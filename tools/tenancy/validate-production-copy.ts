/** Preparation and preservation checks for a DISPOSABLE production clone only.
 * Deliberately refuses the real production database name. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { centralPrisma as prisma } from '../../src/lib/prisma';

type Column = { table_schema: string; table_name: string; column_name: string };
type Fingerprint = { count: number; digest: string };
const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;
const camel = (value: string) => value.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
const compatibility = '20261029110000_align_legacy_columns';
const historical = ['20260609134000_add_vehicle_expense_attachments', '20260609141000_normalize_vehicle_history', '20260617122724_add_reset_token'];
function cli(args: string[]) {
  const result = spawnSync(process.execPath, ['node_modules/prisma/build/index.js', ...args], { env: process.env, encoding: 'utf8', timeout: 120000 });
  if (result.status !== 0) throw new Error(`Prisma ${args[0]} failed: ${result.stderr || result.stdout}`);
  return result.stdout;
}

async function fingerprints(originalColumns: Column[]) {
  return prisma.$transaction(async tx => {
    await tx.$executeRawUnsafe('SET TRANSACTION READ ONLY');
    await tx.$executeRawUnsafe("SET LOCAL TIME ZONE 'UTC'");
    const currentColumns = await tx.$queryRaw<Column[]>`SELECT table_schema,table_name,column_name FROM information_schema.columns WHERE table_schema IN ('public','auth')`;
    const tables = [...new Set(originalColumns.map(column => `${column.table_schema}.${column.table_name}`))].sort();
    const result: Record<string, Fingerprint> = {};
    for (const table of tables) {
      if (table === 'public._prisma_migrations') continue; // expected new metadata
      const [schema, name] = table.split('.');
      const fields = originalColumns.filter(column => column.table_schema === schema && column.table_name === name);
      const args = fields.flatMap(column => {
        const current = currentColumns.some(c => c.table_schema === schema && c.table_name === name && c.column_name === column.column_name)
          ? column.column_name : camel(column.column_name);
        let expression = `r.${quote(current)}`;
        // Canonicalize known legacy text timestamps without discarding precision.
        if (name === 'vehicle_history' && ['eventDate', 'createdAt', 'updatedAt'].includes(current)) {
          expression = `(${expression}::timestamptz AT TIME ZONE 'UTC')`;
        }
        return [`'${column.column_name.replaceAll("'", "''")}'`, expression];
      }).join(', ');
      const row = `jsonb_build_object(${args})`;
      const [fingerprint] = await tx.$queryRawUnsafe<Fingerprint[]>(
        `SELECT count(*)::int AS count, md5(COALESCE(string_agg(md5((${row})::text),'' ORDER BY md5((${row})::text)),'')) AS digest FROM ${quote(schema)}.${quote(name)} r`);
      result[table] = fingerprint;
    }
    return result;
  }, { isolationLevel: 'RepeatableRead', timeout: 120000 });
}

async function main() {
  const url = new URL(process.env.DATABASE_URL!);
  assert.equal(process.env.RUN_PRODUCTION_COPY_VALIDATION, '1');
  assert.ok(['localhost', '127.0.0.1'].includes(url.hostname));
  assert.match(url.pathname, /^\/fz_check_[a-z0-9_]+$/);
  const reportDir = process.env.VALIDATION_REPORT_DIR || 'validation-report';
  fs.mkdirSync(reportDir, { recursive: true, mode: 0o700 });
  const columns = await prisma.$queryRaw<Column[]>`SELECT table_schema,table_name,column_name FROM information_schema.columns WHERE table_schema IN ('public','auth') ORDER BY table_schema,table_name,ordinal_position`;
  const before = await fingerprints(columns);
  fs.writeFileSync(path.join(reportDir, 'before.json'), JSON.stringify(before, null, 2), { mode: 0o600 });
  const applied = new Set((await prisma.$queryRaw<Array<{ migration_name: string }>>`SELECT migration_name FROM public._prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`).map(row => row.migration_name));
  // Reconcile only the three audited, partly-applied historical migrations.
  // This is the rehearsal procedure, never a generic "resolve all" command.
  cli(['db', 'execute', '--file', `prisma/migrations/${compatibility}/migration.sql`, '--schema', 'prisma/schema.prisma']);
  cli(['db', 'execute', '--file', `prisma/migrations/${historical[1]}/migration.sql`, '--schema', 'prisma/schema.prisma']);
  const [checks] = await prisma.$queryRaw<Array<{ valid: boolean }>>`
    SELECT (
      (SELECT count(*) FROM information_schema.columns WHERE table_schema='public' AND table_name='vehicle_expenses' AND column_name IN ('fileDataUri','fileName','fileType') AND data_type='text')=3
      AND (SELECT count(*) FROM information_schema.columns WHERE table_schema='public' AND table_name='vehicle_history' AND column_name IN ('eventDate','createdAt','updatedAt') AND data_type='timestamp without time zone')=3
      AND (SELECT count(*) FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name IN ('resetToken','resetTokenExpiry'))=2
      AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name='status' AND column_default LIKE '%active%')
      AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='vehicle_history' AND column_name='updatedAt' AND column_default IS NULL)
    ) AS valid`;
  assert.ok(checks.valid, 'Historical prerequisites differ from the expected schema');
  assert.deepEqual(await fingerprints(columns), before, 'Compatibility changes altered original data');
  for (const migration of [...historical, compatibility]) {
    if (!applied.has(migration)) cli(['migrate', 'resolve', '--applied', migration]);
  }
  cli(['migrate', 'deploy']);
  const after = await fingerprints(columns);
  assert.deepEqual(after, before, 'Original data changed during central migrations');
  const report = { database: url.pathname.slice(1), productionDatabaseTouched: false,
    preservedTables: Object.keys(after).length, exactExceptTimestampRepresentation: true,
    reconciledHistoricalMigrations: historical.filter(name => !applied.has(name)),
    compatibilityMigration: compatibility, dataPreserved: true, tables: after };
  fs.writeFileSync(path.join(reportDir, 'preservation.json'), JSON.stringify(report, null, 2), { mode: 0o600 });
  console.log(JSON.stringify({ dataPreserved: true, tables: report.preservedTables,
    transactions: after['public.transactions'].count, forecasts: after['public.forecast_items'].count }));
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
