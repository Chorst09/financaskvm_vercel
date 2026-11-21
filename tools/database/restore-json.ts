import { readFile } from 'node:fs/promises';
import { PrismaClient } from '@prisma/client';
import { prepareBackup, restorePreparedBackup } from '../../src/lib/backup-restore';
import { withTenantPrisma } from '../../src/lib/tenancy/client';
import { assertFamilyAccess } from '../../src/lib/tenancy/policy';

async function main() {
  const args = process.argv.slice(2);
  const option = (name: string) => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };
  const file = option('--file');
  if (!file) throw new Error('Informe --file CAMINHO_DO_JSON. Sem --apply, apenas valida o arquivo.');
  const raw = JSON.parse(await readFile(file, 'utf8'));
  const userId = option('--user-id');
  const preview = prepareBackup(raw, { userId: userId || 'preview-only', familyId: null });
  console.log(JSON.stringify({ records: Object.values(preview).reduce((sum, rows) => sum + rows.length, 0), tables: Object.fromEntries(Object.entries(preview).map(([key, rows]) => [key, rows.length])) }, null, 2));
  if (!args.includes('--apply')) return;
  if (!userId || !process.env.DATABASE_URL) throw new Error('Para restaurar, informe --user-id e DATABASE_URL no ambiente.');
  const database = decodeURIComponent(new URL(process.env.DATABASE_URL).pathname.slice(1));
  if (option('--expect-database') !== database) throw new Error('Confirme o destino com --expect-database NOME_DO_BANCO.');
  const db = new PrismaClient();
  try {
    const user = await db.user.findUniqueOrThrow({ where: { id: userId }, include: { family: true } });
    if (user.status !== 'active') throw new Error('Usuário de destino inativo');
    if (user.familyId) {
      if (!user.family || !user.familyRole || user.family.schemaVersion !== 1) throw new Error('Família incompatível');
      assertFamilyAccess(user.family);
    }
    const target = { userId, familyId: user.familyId };
    const prepared = prepareBackup(raw, target);
    const restore = (client: any) => client.$transaction(async (tx: any) => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${user.familyId || userId}))::text`;
      return restorePreparedBackup(tx, prepared, target, false);
    }, { maxWait: 10000, timeout: 120000, isolationLevel: 'Serializable' });
    const stats = user.familyId ? await withTenantPrisma(user.family!.schemaName!, restore) : await restore(db);
    console.log(JSON.stringify({ restored: true, stats }));
  } finally { await db.$disconnect(); }
}
main().catch(error => { console.error(error instanceof Error ? error.message : 'Falha na restauração'); process.exitCode = 1; });
