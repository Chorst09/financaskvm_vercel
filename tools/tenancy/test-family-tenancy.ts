/** Integration test. Use ONLY a disposable local PostgreSQL and local Next server. */
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { centralPrisma } from '../../src/lib/prisma';
import { provisionFamily } from '../../src/lib/tenancy/provision';
import { withTenantPrisma } from '../../src/lib/tenancy/client';
import { migrateLegacyFamily } from '../../src/lib/tenancy/migrate-legacy';
import { syncFamilyPlanForOwner } from '../../src/lib/tenancy/billing';

async function main() {
  const db = new URL(process.env.DATABASE_URL!);
  const base = process.env.TENANCY_TEST_URL || 'http://localhost:3059';
  assert.equal(process.env.RUN_TENANCY_INTEGRATION, '1');
  assert.ok(['localhost', '127.0.0.1'].includes(db.hostname) && db.port !== '5432');
  assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
  const suffix = randomUUID();
  const password = 'temporary-test-password';
  const families: string[] = [];
  const planId = randomUUID();
  async function login(email: string) {
    const csrfResponse = await fetch(base + '/api/auth/csrf');
    const { csrfToken } = await csrfResponse.json();
    const initialCookie = csrfResponse.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
    const response = await fetch(base + '/api/auth/callback/credentials', { method: 'POST', redirect: 'manual',
      headers: { cookie: initialCookie, 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ csrfToken, email, password, json: 'true' }) });
    const cookie = response.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
    assert.match(cookie, /next-auth.session-token/);
    return cookie;
  }
  async function api(path: string, cookie: string, method = 'GET', body?: unknown) {
    const result = await fetch(base + path, { method, headers: { cookie, 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: result.status, body: await result.json() };
  }
  try {
    await centralPrisma.licensePlan.create({ data: { id: planId, name: `test-${suffix}`, displayName: 'Test plan', durationDays: 30, price: 1, features: [] } });
    const signup = await api('/api/auth/register', '', 'POST', {
      familyName: 'Checkout test family', name: 'Checkout administrator',
      email: `signup-${suffix}@example.test`, password, planId,
    });
    assert.equal(signup.status, 201, JSON.stringify(signup));
    families.push(signup.body.family.id);
    const signupUser = await centralPrisma.user.findUniqueOrThrow({ where: { id: signup.body.user.id } });
    assert.equal(signupUser.familyRole, 'ADMIN');
    assert.equal(signupUser.role, 'user');
    assert.equal(await centralPrisma.license.count({ where: { userId: signupUser.id, paymentStatus: 'pending' } }), 1);
    const signupCookie = await login(signupUser.email);
    assert.equal((await api('/api/family', signupCookie)).body.family.id, signup.body.family.id);
    assert.equal((await api('/api/admin/families', signupCookie)).status, 403);
    // Rehearse the state transition performed AFTER a provider-verified event;
    // no provider request or real charge is made by this test.
    const expiry = new Date(Date.now() + 30 * 86400000);
    await centralPrisma.user.update({ where: { id: signupUser.id }, data: { licenseStatus: 'active', licenseExpiry: expiry, trialEndsAt: null } });
    await syncFamilyPlanForOwner(signupUser.id);
    assert.equal((await centralPrisma.families.findUniqueOrThrow({ where: { id: signup.body.family.id } })).planStatus, 'ACTIVE');
    const a = await provisionFamily({ familyName: 'Family A', name: 'Admin A', email: `a-${suffix}@example.test`, password });
    families.push(a.family.id);
    const b = await provisionFamily({ familyName: 'Family B', name: 'Admin B', email: `b-${suffix}@example.test`, password });
    families.push(b.family.id);
    // MASTER is a platform role separate from family ADMIN.
    await centralPrisma.user.update({ where: { id: a.user.id }, data: { role: 'admin' } });
    const cookieA = await login(a.user.email);
    const cookieB = await login(b.user.email);
    assert.equal((await api('/api/make-admin', cookieB, 'POST', {})).status, 403);
    assert.equal((await centralPrisma.user.findUniqueOrThrow({ where: { id: b.user.id } })).role, 'user');
    const licensesBefore = await centralPrisma.license.count();
    const fakePayment = { action: 'test_payment', userId: b.user.id, planId, amount: 1 };
    assert.ok([401, 403].includes((await api('/api/webhooks/payment', '', 'POST', fakePayment)).status));
    assert.equal((await api('/api/webhooks/payment', cookieB, 'POST', fakePayment)).status, 403);
    if (process.env.TENANCY_TEST_SERVER_PRODUCTION === '1') {
      assert.equal((await api('/api/webhooks/payment', cookieA, 'POST', fakePayment)).status, 403);
    }
    assert.equal(await centralPrisma.license.count(), licensesBefore);
    assert.equal((await api('/api/admin/families', cookieB)).status, 403);
    const listed = await api('/api/admin/families', cookieA);
    assert.equal(listed.status, 200);
    assert.ok(listed.body.families.some((family: any) => family.id === a.family.id));
    const details = await api(`/api/admin/families/${b.family.id}`, cookieA);
    assert.equal(details.status, 200);
    assert.equal(details.body.tenantUsers[0].password, undefined);
    const update = { name: 'Family B updated', planStatus: details.body.planStatus,
      planExpiresAt: details.body.planExpiresAt, updatedAt: details.body.updatedAt };
    assert.equal((await api(`/api/admin/families/${b.family.id}`, cookieA, 'PATCH', update)).status, 200);
    assert.equal((await api(`/api/admin/families/${b.family.id}`, cookieA, 'PATCH', update)).status, 409);
    const newFamily = await api('/api/admin/families', cookieA, 'POST', {
      familyName: 'Family C', name: 'Admin C', email: `c-${suffix}@example.test`, password,
    });
    assert.equal(newFamily.status, 201, JSON.stringify(newFamily));
    families.push(newFamily.body.family.id);
    assert.equal(newFamily.body.user.familyRole, 'ADMIN');
    const masterMember = await api(`/api/admin/families/${b.family.id}/members`, cookieA, 'POST', {
      name: 'Master-added member', email: `master-member-${suffix}@example.test`, password,
    });
    assert.equal(masterMember.status, 201, JSON.stringify(masterMember));
    const memberStatusUrl = `/api/admin/families/${b.family.id}/members/${masterMember.body.id}`;
    assert.equal((await api(memberStatusUrl, cookieA, 'PATCH', { status: 'suspended' })).status, 200);
    assert.equal((await api(memberStatusUrl, cookieA, 'PATCH', { status: 'active' })).status, 200);
    assert.equal((await api(`/api/admin/families/${a.family.id}/members/${masterMember.body.id}`, cookieA, 'PATCH', { status: 'suspended' })).status, 404);
    assert.equal((await api(`/api/admin/families/${a.family.id}/members/${a.user.id}`, cookieA, 'PATCH', { status: 'suspended' })).status, 403);
    const ownFamily = await api('/api/family', cookieB);
    assert.equal(ownFamily.body.family.id, b.family.id);
    const memberEmail = `member-${suffix}@example.test`;
    const member = await api('/api/family/members', cookieA, 'POST', { name: 'Member A', email: memberEmail, password });
    assert.equal(member.status, 201, JSON.stringify(member));
    assert.equal(member.body.familyRole, 'MEMBER');
    assert.equal(member.body.password, undefined);
    const memberCookie = await login(memberEmail);
    assert.equal((await api('/api/admin/families', memberCookie)).status, 403);
    assert.equal((await api('/api/family/members', cookieA, 'POST', { name: 'Invalid', email: `override-${suffix}@example.test`, password, familyId: b.family.id, role: 'ADMIN' })).status, 400);
    assert.equal((await api('/api/family/members', memberCookie)).status, 403);
    assert.equal((await api('/api/family/members', memberCookie, 'POST', { name: 'Intruder', email: `x-${suffix}@example.test`, password })).status, 403);
    assert.equal((await api('/api/checkout/create', memberCookie, 'POST', { planId })).status, 403);
    const category = await api('/api/categories', cookieA, 'POST', { name: 'Shared', type: 'expense' });
    assert.equal(category.status, 201, JSON.stringify(category));
    const memberCategories = await api('/api/categories', memberCookie);
    assert.ok(memberCategories.body.some((row: any) => row.id === category.body.id));
    assert.deepEqual((await api('/api/categories', cookieB)).body, []);
    assert.equal((await api(`/api/categories/${category.body.id}`, cookieB, 'PATCH', { name: 'Attack', type: 'expense', color: '#123456', icon: 'Home' })).status, 404);
    const updated = await api(`/api/categories/${category.body.id}`, memberCookie, 'PATCH', { name: 'Edited by member', type: 'expense', color: '#123456', icon: 'Home' });
    assert.equal(updated.status, 200, JSON.stringify(updated));
    const account = await api('/api/bank-accounts', cookieA, 'POST', { name: 'Shared account', accountNumber: '123', accountType: 'checking', balance: 0 });
    assert.equal(account.status, 201, JSON.stringify(account));
    const transaction = await api('/api/transactions', memberCookie, 'POST', {
      description: 'Family expense', amount: 25, type: 'expense', date: new Date().toISOString(), categoryId: category.body.id, bankAccountId: account.body.id,
    });
    assert.equal(transaction.status, 201, JSON.stringify(transaction));
    assert.ok((await api('/api/transactions', cookieA)).body.some((row: any) => row.id === transaction.body.id));
    assert.deepEqual((await api('/api/transactions', cookieB)).body, []);
    await withTenantPrisma(a.family.schemaName, async client => {
      assert.equal((await client.bankAccount.findUniqueOrThrow({ where: { id: account.body.id } })).balance, -25);
    });
    // A duplicate email must roll back both family registry and DDL.
    const beforeFamilies = await centralPrisma.families.count();
    const beforeSchemas = await centralPrisma.$queryRawUnsafe<any[]>("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'family_%'");
    await assert.rejects(() => provisionFamily({ familyName: 'Rollback', name: 'Duplicate', email: a.user.email, password }));
    assert.equal(await centralPrisma.families.count(), beforeFamilies);
    const afterSchemas = await centralPrisma.$queryRawUnsafe<any[]>("SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'family_%'");
    assert.equal(afterSchemas.length, beforeSchemas.length);
    // Existing public records are copied explicitly and membership switched only
    // after the entire copy succeeds; original records remain for recovery.
    const legacyId = randomUUID();
    families.push(legacyId);
    await centralPrisma.families.create({ data: { id: legacyId, name: 'Legacy', updatedAt: new Date() } });
    const legacyUser = await centralPrisma.user.create({ data: { email: `legacy-${suffix}@example.test`, licenseStatus: 'trial', trialEndsAt: new Date(Date.now() + 86400000) } });
    await centralPrisma.family_members.create({ data: { id: randomUUID(), userId: legacyUser.id, familyId: legacyId, role: 'admin', updatedAt: new Date() } });
    const oldCategory = await centralPrisma.category.create({ data: { userId: legacyUser.id, name: 'Legacy category', type: 'expense' } });
    const migrated = await migrateLegacyFamily(legacyId, legacyUser.id);
    // Cleanup uses schemaName from registry because legacy family IDs need not
    // match the generated schema identifier.
    await withTenantPrisma(migrated.schemaName, async client => {
      assert.equal((await client.category.findUniqueOrThrow({ where: { id: oldCategory.id } })).name, 'Legacy category');
    });
    assert.ok(await centralPrisma.category.findUnique({ where: { id: oldCategory.id } }));
    await centralPrisma.families.update({ where: { id: a.family.id }, data: { planStatus: 'SUSPENDED' } });
    assert.equal((await api('/api/user/check-access', cookieA)).status, 200);
    assert.equal((await api(`/api/admin/families/${a.family.id}`, cookieA)).status, 200);
    assert.equal((await api('/api/family/members', cookieA)).status, 403);
    assert.equal((await api('/api/user/check-access', memberCookie)).status, 403);
    console.log('PASS: MASTER family management, family ADMIN/MEMBER boundaries, isolation, member access, optimistic concurrency, billing suspension, legacy migration and atomic DDL rollback');
  } finally {
    for (const id of families) {
      const family = await centralPrisma.families.findUnique({ where: { id } });
      await centralPrisma.user.deleteMany({ where: { familyId: id } });
      await centralPrisma.families.delete({ where: { id } });
      if (family?.schemaName) await centralPrisma.$executeRawUnsafe(`DROP SCHEMA "${family.schemaName}" CASCADE`);
    }
    await centralPrisma.licensePlan.delete({ where: { id: planId } });
    await centralPrisma.$disconnect();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
