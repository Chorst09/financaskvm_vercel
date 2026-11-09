/** Compare actual cloned financial data before/after family migration.
 * This script refuses production URLs; session tokens use staging-only secrets. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { encode } from 'next-auth/jwt';
import { centralPrisma as prisma } from '../../src/lib/prisma';
import { migrateLegacyUser } from '../../src/lib/tenancy/migrate-legacy';
import { financialTables } from '../../src/lib/tenancy/models';

const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;
async function main() {
  const url = new URL(process.env.DATABASE_URL!);
  const base = process.env.TENANCY_TEST_URL!;
  assert.equal(process.env.RUN_PRODUCTION_COPY_VALIDATION, '1');
  assert.match(url.pathname, /^\/fz_check_[a-z0-9_]+$/);
  assert.ok(['localhost', '127.0.0.1'].includes(url.hostname));
  assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
  assert.ok(process.env.VALIDATION_OWNER_EMAIL && process.env.NEXTAUTH_SECRET);
  const owner = await prisma.user.findUniqueOrThrow({ where: { email: process.env.VALIDATION_OWNER_EMAIL } });
  assert.equal(owner.familyId, null);
  assert.equal(owner.status, 'active');
  const token = await encode({ secret: process.env.NEXTAUTH_SECRET!, maxAge: 3600,
    token: { id: owner.id, email: owner.email, name: owner.name, role: owner.role, status: owner.status } });
  const cookie = `next-auth.session-token=${token}`;
  async function read(endpoint: string) {
    const result = await fetch(base + endpoint, { headers: { cookie } });
    const body = await result.json();
    assert.equal(result.status, 200, `${endpoint}: HTTP ${result.status}`);
    return body;
  }
  const endpoints: Record<string, string> = {
    transactions: '/api/transactions', forecast_items: '/api/forecast-items', bank_accounts: '/api/bank-accounts',
    credit_cards: '/api/credit-cards', categories: '/api/categories', vehicles: '/api/vehicles',
    vehicle_expenses: '/api/vehicle-expenses', vehicle_history: '/api/vehicle-history',
  };
  const beforeResponses: Record<string, any[]> = {};
  const expectedCounts: Record<string, number> = {};
  for (const table of financialTables) {
    const [count] = await prisma.$queryRawUnsafe<Array<{ count: number }>>(
      `SELECT count(*)::int AS count FROM public.${quote(table)} WHERE "userId"=$1`, owner.id);
    expectedCounts[table] = count.count;
  }
  for (const [table, endpoint] of Object.entries(endpoints)) {
    const body = await read(endpoint);
    const rows = Array.isArray(body) ? body : body.vehicles;
    assert.ok(Array.isArray(rows), `Unexpected response for ${endpoint}`);
    assert.equal(rows.length, expectedCounts[table], `Legacy rows missing from ${endpoint}`);
    beforeResponses[table] = rows;
  }
  async function snapshot(excludeFamily?: string) {
    const result: Record<string, unknown> = {};
    const tables = await prisma.$queryRaw<Array<{ schemaname: string; tablename: string }>>`
      SELECT schemaname,tablename FROM pg_tables WHERE schemaname IN ('public','auth') ORDER BY schemaname,tablename`;
    for (const { schemaname: schema, tablename: table } of tables) {
      const parameters: string[] = [];
      let where = '';
      let value = 'to_jsonb(r)';
      if (schema === 'public' && table === 'users') {
        value = "CASE WHEN id=$1 THEN to_jsonb(r)-'familyId'-'familyRole'-'updatedAt' ELSE to_jsonb(r) END";
        parameters.push(owner.id);
      } else if (excludeFamily && schema === 'public' && ['families', 'family_members'].includes(table)) {
        where = `WHERE ${table === 'families' ? 'id' : '"familyId"'} IS DISTINCT FROM $1`;
        parameters.push(excludeFamily);
      }
      const [fingerprint] = await prisma.$queryRawUnsafe(
        `SELECT count(*)::int AS count,md5(COALESCE(string_agg(md5((${value})::text),'' ORDER BY md5((${value})::text)),'')) AS digest FROM ${quote(schema)}.${quote(table)} r ${where}`, ...parameters) as any[];
      result[`${schema}.${table}`] = fingerprint;
    }
    return result;
  }
  const original = await snapshot();
  const migrated = await migrateLegacyUser(owner.id, 'Família de validação');
  assert.deepEqual(migrated.counts, expectedCounts);
  assert.deepEqual(await snapshot(migrated.familyId), original, 'Original records or another user changed');
  for (const [table, endpoint] of Object.entries(endpoints)) {
    const body = await read(endpoint);
    const rows = Array.isArray(body) ? body : body.vehicles;
    const normalize = (records: any[]) => records.map(record => {
      const { _count, transactionsCount, ...rest } = record;
      return rest;
    }).sort((a, b) => a.id.localeCompare(b.id));
    assert.deepEqual(normalize(rows), normalize(beforeResponses[table]), `Content changed in ${endpoint}`);
  }
  const session = await read('/api/auth/session');
  assert.equal(session.user.familyId, migrated.familyId);
  assert.equal(session.user.familyRole, 'ADMIN');
  const user = await prisma.user.findUniqueOrThrow({ where: { id: owner.id } });
  assert.equal(user.password, owner.password);
  assert.equal(user.role, owner.role);
  assert.equal(user.licenseStatus, owner.licenseStatus);
  assert.equal(user.licenseExpiry?.toISOString(), owner.licenseExpiry?.toISOString());
  // A family member must see the same actual cloned data, without MASTER access.
  const temporaryMember = await prisma.user.create({ data: {
    email: `validation-member-${randomUUID()}@example.test`, name: 'Validation member',
    familyId: migrated.familyId, familyRole: 'MEMBER', role: 'user', status: 'active',
  }, select: { id: true, email: true } });
  try {
    const memberToken = await encode({ secret: process.env.NEXTAUTH_SECRET!, maxAge: 600,
      token: { id: temporaryMember.id, email: temporaryMember.email, name: 'Validation member', role: 'user', status: 'active' } });
    for (const table of ['transactions', 'forecast_items']) {
      const response = await fetch(base + endpoints[table], { headers: { cookie: `next-auth.session-token=${memberToken}` } });
      assert.equal(response.status, 200);
      const rows = await response.json();
      assert.deepEqual(rows.map((row: any) => row.id).sort(), beforeResponses[table].map(row => row.id).sort());
    }
    const denied = await fetch(base + '/api/admin/families', { redirect: 'manual', headers: { cookie: `next-auth.session-token=${memberToken}` } });
    assert.equal(denied.status, 403);
  } finally { await prisma.user.delete({ where: { id: temporaryMember.id } }); }
  assert.deepEqual(await snapshot(migrated.familyId), original, 'Temporary member checks changed original records');
  const report = { dataPreserved: true, originalTablesCompared: Object.keys(original).length,
    passwordLicenseAndPlatformRolePreserved: true, memberAccessToActualClonedDataVerified: true,
    apiContentIdentical: Object.keys(endpoints),
    migratedCounts: migrated.counts, familyId: migrated.familyId, schemaName: migrated.schemaName };
  const dir = process.env.VALIDATION_REPORT_DIR || 'Backup/production-validation-20261029';
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  fs.writeFileSync(path.join(dir, 'family-data-preservation.json'), JSON.stringify(report, null, 2), { mode: 0o600 });
  console.log(JSON.stringify({ dataPreserved: true, tables: report.originalTablesCompared, apiEndpoints: Object.keys(endpoints).length,
    transactions: migrated.counts.transactions, forecasts: migrated.counts.forecast_items }));
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
