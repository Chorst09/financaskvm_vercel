import { PrismaClient } from '@prisma/client';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('Defina DATABASE_URL explicitamente no ambiente.');
const args = process.argv.slice(2);
const expected = args[args.indexOf('--expect-database') + 1];
const database = decodeURIComponent(new URL(databaseUrl).pathname.slice(1));
if (!args.includes('--apply-empty') || !args.includes('--expect-database') || expected !== database) {
  throw new Error('Use --apply-empty --expect-database NOME_DO_BANCO. Exclusivo para um banco novo e vazio.');
}
const sql = readFileSync('prisma/bootstrap/empty-database.sql', 'utf8');
const hash = createHash('sha256').update(readFileSync('prisma/schema.prisma')).digest('hex');
if (!sql.startsWith(`-- Prisma schema sha256: ${hash}\n`)) throw new Error('Bootstrap desatualizado; execute npm run db:bootstrap:generate.');
const db = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
try {
  await db.$transaction(async tx => {
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext('financaszen-empty-bootstrap'))::text`;
    const objects = await tx.$queryRawUnsafe(`SELECT c.oid FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname NOT LIKE 'pg_%' AND n.nspname <> 'information_schema' UNION ALL SELECT t.oid FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname NOT LIKE 'pg_%' AND n.nspname <> 'information_schema' AND t.typtype IN ('e','d')`);
    if (objects.length) throw new Error('O banco contém objetos. Nenhuma alteração foi aplicada; use uma base nova e vazia.');
    for (const statement of sql.split(';').map(s => s.trim()).filter(Boolean)) await tx.$executeRawUnsafe(statement);
  }, { maxWait: 10000, timeout: 120000 });
  console.log('Estrutura completa criada em transação. Nenhum usuário ou dado financeiro foi criado.');
} finally { await db.$disconnect(); }
