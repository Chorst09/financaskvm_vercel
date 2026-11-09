import { strict as assert } from 'node:assert';
import { afterEach, test, mock } from 'node:test';

process.env.DATABASE_URL ||= 'postgresql://test:test@localhost:5432/test';
process.env.PLUGGY_CLIENT_ID = 'test-client';
process.env.PLUGGY_CLIENT_SECRET = 'test-secret';

afterEach(() => mock.restoreAll());

const prisma = {
  user: { findUnique: async (..._args: any[]): Promise<any> => ({ id: 'owner', status: 'active', familyId: null }) },
  pluggyItem: { findUnique: async (..._args: any[]): Promise<any> => null, upsert: async (..._args: any[]): Promise<any> => null },
  transaction: { findUnique: async (..._args: any[]): Promise<any> => null, upsert: async (..._args: any[]): Promise<any> => null },
};
(globalThis as any).prisma = prisma;
const modules = async () => ({ prisma, ...(await import('./pluggy')) });

test('Pluggy refuses to reassign an existing connection to a different user', async () => {
  const { prisma, savePluggyItem } = await modules();
  mock.method(prisma.pluggyItem, 'findUnique', async () => ({ userId: 'owner' }));
  const fetchMock = mock.method(globalThis, 'fetch', async () => { throw new Error('Unexpected API call'); });
  await assert.rejects(savePluggyItem('other', 'item'), /outro usuario/);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test('Pluggy validates new connection ownership using the provider before storing it', async () => {
  const { prisma, savePluggyItem } = await modules();
  mock.method(prisma.pluggyItem, 'findUnique', async () => null);
  const writes = mock.method(prisma.pluggyItem, 'upsert', async () => { throw new Error('Unexpected write'); });
  mock.method(globalThis, 'fetch', async (url: string) => Response.json(
    url.endsWith('/auth') ? { apiKey: 'test-key' } : { clientUserId: 'owner' },
  ));
  await assert.rejects(savePluggyItem('other', 'item'), /nao pertence/);
  assert.equal(writes.mock.callCount(), 0);
});

test('Pluggy sync rejects spoofed user IDs and accounts from a different connection', async () => {
  const { prisma, syncPluggyTransactions } = await modules();
  mock.method(prisma.pluggyItem, 'findUnique', async () => ({ userId: 'owner' }));
  await assert.rejects(syncPluggyTransactions({ itemId: 'item', clientUserId: 'other' }), /outro usuario/);
  mock.method(globalThis, 'fetch', async (url: string) => Response.json(
    url.endsWith('/auth') ? { apiKey: 'test-key' } : { results: [{ id: 'account-1' }] },
  ));
  await assert.rejects(syncPluggyTransactions({ itemId: 'item', accountId: 'account-2' }), /nao pertence/);
});

test('Pluggy imports every cursor page and keeps repeated imports idempotent', async () => {
  const { prisma, syncPluggyTransactions } = await modules();
  mock.method(prisma.pluggyItem, 'findUnique', async () => ({ userId: 'owner' }));
  const saved = new Map<string, any>();
  mock.method(prisma.transaction, 'findUnique', async ({ where }: any) => saved.get(where.pluggyTransactionId) ?? null);
  mock.method(prisma.transaction, 'upsert', async ({ where, create, update }: any) => {
    const row = saved.has(where.pluggyTransactionId) ? { ...saved.get(where.pluggyTransactionId), ...update } : { id: create.pluggyTransactionId, ...create };
    saved.set(where.pluggyTransactionId, row);
    return row;
  });
  const requests: string[] = [];
  mock.method(globalThis, 'fetch', async (url: string) => {
    requests.push(url);
    if (url.endsWith('/auth')) return Response.json({ apiKey: 'test-key' });
    if (url.includes('/accounts?')) return Response.json({ results: [{ id: 'account-1' }] });
    if (url.includes('after=cursor')) return Response.json({ results: [{ id: 't2', accountId: 'account-1', amount: 200, type: 'CREDIT', date: '2026-10-02', status: 'PENDING' }], next: null });
    return Response.json({ results: [{ id: 't1', accountId: 'account-1', amount: -100, type: 'DEBIT', date: '2026-10-01' }], next: '?accountId=account-1&after=cursor' });
  });
  assert.deepEqual(await syncPluggyTransactions({ itemId: 'item' }), { imported: 2, updated: 0 });
  assert.deepEqual(await syncPluggyTransactions({ itemId: 'item' }), { imported: 0, updated: 2 });
  assert.equal(saved.size, 2);
  assert.equal(saved.get('t1').amount, -100);
  assert.equal(saved.get('t2').amount, 200);
  assert.equal(saved.get('t2').status, 'pending');
  assert.ok(requests.some(url => url.endsWith('/v2/transactions?accountId=account-1&after=cursor')));
});
