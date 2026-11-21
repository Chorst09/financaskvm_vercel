/** Use only a new disposable PostgreSQL on a non-default loopback port. */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { centralPrisma } from '../../src/lib/prisma';
import { provisionFamily } from '../../src/lib/tenancy/provision';
import { withTenantPrisma } from '../../src/lib/tenancy/client';
import { backupTables, prepareBackup, restorePreparedBackup } from '../../src/lib/backup-restore';

function canonical(value: any): any {
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  return value;
}
async function main() {
  const url = new URL(process.env.DATABASE_URL!);
  assert.equal(process.env.RUN_BACKUP_REHEARSAL, '1');
  assert.ok(['localhost', '127.0.0.1'].includes(url.hostname) && url.port && url.port !== '5432');
  assert.equal(url.pathname, '/icp_restore_test');
  const file = process.argv[2];
  assert.ok(file, 'Informe o arquivo de backup como argumento');
  const raw = JSON.parse(await readFile(file, 'utf8'));
  execFileSync(process.execPath, ['tools/database/bootstrap-empty.mjs', '--apply-empty', '--expect-database', 'icp_restore_test'], { stdio: 'inherit' });
  // A second attempt must refuse the existing schema, preserving all objects.
  assert.throws(() => execFileSync(process.execPath, ['tools/database/bootstrap-empty.mjs', '--apply-empty', '--expect-database', 'icp_restore_test'], { stdio: 'pipe' }));
  const a = await provisionFamily({ familyName: 'Restore test A', name: 'Test A', email: `a-${randomUUID()}@example.test`, password: 'temporary-local-test' });
  const b = await provisionFamily({ familyName: 'Restore test B', name: 'Test B', email: `b-${randomUUID()}@example.test`, password: 'temporary-local-test' });
  const target = { userId: a.user.id, familyId: a.family.id };
  const data = prepareBackup(raw, target);
  const expected = Object.values(data).reduce((n, rows) => n + rows.length, 0);
  await withTenantPrisma(a.family.schemaName, async client => {
    const restore = (prepared = data, clear = false) => client.$transaction(tx => restorePreparedBackup(tx, prepared, target, clear), { timeout: 120000 });
    await restore();
    let restored = 0;
    for (const [key, delegate] of backupTables) {
      const actual = await (client as any)[delegate].findMany();
      assert.equal(actual.length, data[key].length, `Contagem: ${key}`);
      const byId = new Map(actual.map((row: any) => [row.id, row]));
      for (const row of data[key]) {
        const saved: any = byId.get(row.id);
        for (const field of Object.keys(row)) assert.deepEqual(canonical(saved[field]), canonical(row[field]), `${key}.${field}`);
      }
      restored += actual.length;
    }
    assert.equal(restored, expected);
    async function fingerprint() {
      const rows = [];
      for (const [, delegate] of backupTables) rows.push(await (client as any)[delegate].findMany({ orderBy: { id: 'asc' } }));
      return createHash('sha256').update(JSON.stringify(canonical(rows))).digest('hex');
    }
    const before = await fingerprint();
    await restore();
    assert.equal(await fingerprint(), before, 'Reimportação altera dados');
    // Force a DB constraint failure late in restoration after clearing data.
    const broken = structuredClone(data);
    const expense = broken.vehicleExpenses[0];
    assert.ok(expense, 'O ensaio exige uma despesa de veículo');
    expense.userId = null;
    await assert.rejects(() => restore(broken, true));
    assert.equal(await fingerprint(), before, 'Falha não reverteu toda a transação');
    await restore(data, true);
    assert.equal(await fingerprint(), before, 'Substituição não preservou todos os campos');
    // Existing foreign-owner IDs and references must not be reassigned.
    const category = data.categories.find(row => data.transactions.some(transaction => transaction.categoryId === row.id))!;
    await client.category.update({ where: { id: category.id }, data: { userId: 'another-family-member' } });
    await assert.rejects(() => restore(), /outro usuário/);
    const referencesOnly = prepareBackup({ transactions: [raw.transactions.find((row: any) => row.categoryId === category.id)] }, target);
    await assert.rejects(() => restore(referencesOnly), /Referência ausente ou de outro usuário/);
    // A destructive restore must not cascade into another member's records.
    await client.category.update({ where: { id: category.id }, data: { userId: target.userId } });
    const transaction = data.transactions.find(row => row.categoryId);
    assert.ok(transaction);
    await client.transaction.update({ where: { id: transaction.id }, data: { userId: 'another-family-member' } });
    const onlyCategories = prepareBackup({ categories: raw.categories }, target);
    await assert.rejects(() => restore(onlyCategories, true), /dados compartilhados/);
  });
  await withTenantPrisma(b.family.schemaName, async client => {
    for (const [, delegate] of backupTables) assert.equal(await (client as any)[delegate].count(), 0, `Vazamento para família B: ${delegate}`);
  });
  // Also rehearse legacy/public destinations with ownership remapping to null family.
  const legacy = await centralPrisma.user.create({ data: { email: `legacy-${randomUUID()}@example.test` } });
  const legacyTarget = { userId: legacy.id, familyId: null };
  const publicData = prepareBackup(raw, legacyTarget);
  await centralPrisma.$transaction(tx => restorePreparedBackup(tx, publicData, legacyTarget), { timeout: 120000 });
  for (const [key, delegate] of backupTables) assert.equal(await (centralPrisma as any)[delegate].count({ where: { userId: legacy.id } }), publicData[key].length);
  if (process.env.RESTORE_TEST_URL) {
    const base = process.env.RESTORE_TEST_URL;
    assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
    const password = 'temporary-api-test-password';
    const c = await provisionFamily({ familyName: 'API restore test', name: 'API test', email: `api-${randomUUID()}@example.test`, password });
    const csrfResponse = await fetch(base + '/api/auth/csrf');
    const { csrfToken } = await csrfResponse.json();
    const cookie = (response: Response) => response.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
    const login = await fetch(base + '/api/auth/callback/credentials', { method: 'POST', redirect: 'manual', headers: { cookie: cookie(csrfResponse), 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ csrfToken, email: c.user.email, password, json: 'true' }) });
    const sessionCookie = cookie(login);
    assert.match(sessionCookie, /next-auth.session-token/);
    const imported = await fetch(base + '/api/backup/import', { method: 'POST', headers: { cookie: sessionCookie, 'content-type': 'application/json' }, body: JSON.stringify({ data: raw, clearExisting: false }) });
    assert.equal(imported.status, 200, 'API de importação falhou');
    const result = await imported.json();
    assert.equal(result.success, true);
    assert.deepEqual(result.stats.errors, []);
    const exported = await fetch(base + '/api/backup/export', { headers: { cookie: sessionCookie } });
    assert.equal(exported.status, 200);
    const apiTarget = { userId: c.user.id, familyId: c.family.id };
    const wanted = prepareBackup(raw, apiTarget);
    const received = prepareBackup(await exported.json(), apiTarget);
    for (const [key] of backupTables) {
      assert.equal(received[key].length, wanted[key].length, `API count: ${key}`);
      for (const row of wanted[key]) {
        const actual = received[key].find(saved => saved.id === row.id)!;
        assert.ok(actual, `API missing record: ${key}`);
        for (const field of Object.keys(row)) assert.deepEqual(canonical(actual[field]), canonical(row[field]), `API ${key}.${field}`);
      }
    }
    console.log('PASS: authenticated production API imported and re-exported every backup field');
  }
  console.log(JSON.stringify({ passed: true, restoredRecords: expected, nonEmptyTables: Object.values(data).filter(rows => rows.length).length, checked: ['empty bootstrap', 'bootstrap refuses existing DB', 'all source fields', 'idempotency', 'atomic rollback after deletion', 'replace preserves fields', 'owner collision', 'foreign references', 'cascade protection', 'family isolation', 'legacy public restore'] }, null, 2));
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => centralPrisma.$disconnect());
