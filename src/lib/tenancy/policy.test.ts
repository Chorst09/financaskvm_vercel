import test from 'node:test';
import assert from 'node:assert/strict';
import { assertFamilyAccess, assertSchemaName, familyWhere } from './policy';
import { scopeFinancialSql, hasFinancialTables } from './raw-sql';

const schema = 'family_' + 'a'.repeat(32);
test('schema identifiers reject injection and public schema', () => {
  assert.equal(assertSchemaName(schema), schema);
  for (const input of ['public', 'family_x', schema + '"; DROP SCHEMA public CASCADE;--']) {
    assert.throws(() => assertSchemaName(input));
  }
});
test('expired, suspended and incomplete families fail closed', () => {
  const family = { schemaName: schema, provisioningStatus: 'ready', planStatus: 'TRIAL', planExpiresAt: new Date('2030-01-01') };
  assert.doesNotThrow(() => assertFamilyAccess(family, new Date('2026-01-01')));
  for (const override of [{ planStatus: 'SUSPENDED' }, { provisioningStatus: 'provisioning' }, { planExpiresAt: null }, { planExpiresAt: new Date('2020-01-01') }]) {
    assert.throws(() => assertFamilyAccess({ ...family, ...override }));
  }
});
test('family scope preserves record predicates and creation attribution', () => {
  assert.deepEqual(familyWhere({ id: 'record', userId: 'creator', date: { gte: new Date(0) } }), { id: 'record', date: { gte: new Date(0) } });
});
test('seven-day trial blocks at the exact deadline, including an existing session', () => {
  const startedAt = new Date('2026-10-30T18:00:00Z');
  const deadline = new Date(startedAt.getTime() + 7 * 86_400_000);
  const family = { schemaName: schema, provisioningStatus: 'ready', planStatus: 'TRIAL', planExpiresAt: deadline };
  assert.doesNotThrow(() => assertFamilyAccess(family, new Date(deadline.getTime() - 1)));
  assert.throws(() => assertFamilyAccess(family, deadline));
  assert.throws(() => assertFamilyAccess(family, new Date(deadline.getTime() + 1)));
  assert.doesNotThrow(() => assertFamilyAccess({ ...family, planStatus: 'ACTIVE', planExpiresAt: new Date(deadline.getTime() + 30 * 86_400_000) }, deadline));
});
test('SQL scopes financial tables and ownership predicates while preserving parameters', () => {
  const query = scopeFinancialSql('SELECT t.id FROM transactions t LEFT JOIN public.categories c ON c.id = t."categoryId" WHERE t."userId" = $1 AND t.id = $2', ['admin', 'record'], schema, 'family-id');
  assert.match(query.sql, new RegExp(`FROM "${schema}"\\."transactions"`));
  assert.match(query.sql, new RegExp(`JOIN "${schema}"\\."categories"`));
  assert.match(query.sql, /"familyId" = \$3/);
  assert.match(query.sql, /\$1::text IS NOT NULL/);
  assert.deepEqual(query.params, ['admin', 'record', 'family-id']);
  assert.equal(hasFinancialTables("SELECT 'transactions' FROM users -- categories"), false);
  assert.throws(() => scopeFinancialSql('SELECT * FROM other.transactions', [], schema, 'id'));
});
