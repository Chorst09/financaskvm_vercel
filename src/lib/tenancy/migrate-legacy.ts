import { randomUUID } from 'node:crypto';
import type { Prisma } from '@prisma/client';
import { centralPrisma } from '../prisma';
import { applyInitialTenantMigration, TENANT_SCHEMA_VERSION } from './provision';
import { financialTables } from './models';

type Column = { column_name: string; is_nullable: string };
const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;
const snakeCase = (value: string) => value.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
const transactionOptions = { isolationLevel: 'Serializable' as const, timeout: 120000 };

async function lockMigrationTables(tx: Prisma.TransactionClient) {
  // Pause the application too, so no in-flight legacy request writes after
  // commit. Locks keep other database connections from changing the snapshot.
  const tables = ['users', 'families', 'family_members', ...financialTables];
  await tx.$executeRawUnsafe(`LOCK TABLE ${tables.map(table => `public.${quote(table)}`).join(', ')} IN SHARE ROW EXCLUSIVE MODE`);
}

async function migrateFamily(tx: Prisma.TransactionClient, familyId: string, adminId: string) {
  const family = await tx.families.findUniqueOrThrow({ where: { id: familyId } });
  if (family.schemaName || family.provisioningStatus !== 'legacy') throw new Error('Família já provisionada');
  const memberships = await tx.family_members.findMany({ where: { familyId } });
  const ids = [...new Set(memberships.map(member => member.userId))];
  if (!ids.includes(adminId)) throw new Error('Administrador deve ser membro da família existente');
  const users = await tx.user.findMany({ where: { id: { in: ids } } });
  if (users.some(user => user.familyId)) throw new Error('Usuário já vinculado a um tenant');
  const otherMemberships = await tx.family_members.count({ where: { userId: { in: ids }, familyId: { not: familyId } } });
  if (otherMemberships) throw new Error('Resolva os usuários com múltiplas famílias antes de migrar');
  const owner = users.find(user => user.id === adminId)!;
  const schemaName = `family_${randomUUID().replaceAll('-', '')}`;
  await applyInitialTenantMigration(tx, schemaName);
  const counts: Record<string, number> = {};
  for (const table of financialTables) {
    const targetColumns = await tx.$queryRaw<Column[]>`
      SELECT column_name, is_nullable FROM information_schema.columns
      WHERE table_schema = ${schemaName} AND table_name = ${table} ORDER BY ordinal_position`;
    const sourceColumns = await tx.$queryRaw<Column[]>`
      SELECT column_name, is_nullable FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = ${table} ORDER BY ordinal_position`;
    const available = new Set(sourceColumns.map(column => column.column_name));
    const ownerColumn = available.has('userId') ? 'userId' : available.has('user_id') ? 'user_id' : null;
    if (!ownerColumn) throw new Error(`Tabela ${table} sem coluna de proprietário reconhecida`);
    const source = `public.${quote(table)}`;
    const target = `${quote(schemaName)}.${quote(table)}`;
    const predicate = `${quote(ownerColumn)} = ANY($1::text[])`;
    const [count] = await tx.$queryRawUnsafe<Array<{ count: number }>>(
      `SELECT count(*)::int AS count FROM ${source} WHERE ${predicate}`, ids);
    counts[table] = count.count;
    if (!count.count) continue;
    // Old installations used snake_case in some tables. Only known spelling
    // equivalents are accepted; unknown populated columns abort the migration.
    const usedColumns = new Set<string>();
    const projection = targetColumns.map(column => {
      const candidate = available.has(column.column_name) ? column.column_name : snakeCase(column.column_name);
      if (available.has(candidate)) {
        usedColumns.add(candidate);
        return `${quote(candidate)} AS ${quote(column.column_name)}`;
      }
      if (column.is_nullable === 'YES') return `NULL AS ${quote(column.column_name)}`;
      throw new Error(`Coluna obrigatória ausente: ${table}.${column.column_name}`);
    }).join(', ');
    const unknown = sourceColumns.filter(column => !usedColumns.has(column.column_name));
    if (unknown.length) throw new Error(`Colunas sem mapeamento em ${table}: ${unknown.map(column => column.column_name).join(', ')}`);
    const names = targetColumns.map(column => quote(column.column_name)).join(', ');
    const select = `SELECT ${projection} FROM ${source} WHERE ${predicate}`;
    const copied = await tx.$executeRawUnsafe(`INSERT INTO ${target} (${names}) ${select}`, ids);
    if (copied !== count.count) throw new Error(`Contagem divergente em ${table}`);
    // Bidirectional EXCEPT ALL compares every copied value, not just row counts.
    const [verification] = await tx.$queryRawUnsafe<Array<{ identical: boolean }>>(
      `SELECT NOT EXISTS ((${select}) EXCEPT ALL (SELECT ${names} FROM ${target}))
       AND NOT EXISTS ((SELECT ${names} FROM ${target}) EXCEPT ALL (${select})) AS identical`, ids);
    if (!verification.identical) throw new Error(`Conteúdo divergente em ${table}`);
  }
  await tx.user.updateMany({ where: { id: { in: ids } }, data: { familyId, familyRole: 'MEMBER' } });
  await tx.user.update({ where: { id: adminId }, data: { familyRole: 'ADMIN' } });
  await tx.families.update({ where: { id: familyId }, data: {
    schemaName, schemaVersion: TENANT_SCHEMA_VERSION, provisioningStatus: 'ready',
    planStatus: owner.licenseStatus === 'active' ? 'ACTIVE' : owner.licenseStatus === 'trial' ? 'TRIAL' : 'EXPIRED',
    planExpiresAt: owner.licenseStatus === 'trial' ? owner.trialEndsAt : owner.licenseExpiry,
  } });
  return { familyId, schemaName, counts };
}

/** Run during a maintenance window, after a verified backup. */
export async function migrateLegacyFamily(familyId: string, adminId: string) {
  return centralPrisma.$transaction(async tx => {
    await lockMigrationTables(tx);
    return migrateFamily(tx, familyId, adminId);
  }, transactionOptions);
}

/** Create a family for an existing individual account, preserving its password,
 * license, platform role and original financial records. All steps are atomic. */
export async function migrateLegacyUser(userId: string, familyName: string) {
  if (familyName.trim().length < 2 || familyName.length > 100) throw new Error('Nome de família inválido');
  return centralPrisma.$transaction(async tx => {
    await lockMigrationTables(tx);
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
    if (user.familyId || await tx.family_members.count({ where: { userId } })) {
      throw new Error('Usuário já possui vínculo familiar; revise a família existente');
    }
    const familyId = randomUUID();
    await tx.families.create({ data: { id: familyId, name: familyName.trim(), updatedAt: new Date() } });
    await tx.family_members.create({ data: { id: randomUUID(), familyId, userId, role: 'admin', updatedAt: new Date() } });
    return migrateFamily(tx, familyId, userId);
  }, transactionOptions);
}
