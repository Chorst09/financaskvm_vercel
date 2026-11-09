import { withUserFinancialPrisma } from '@/lib/tenancy/background';
import { prisma } from '@/lib/prisma';

const PLUGGY_BASE_URL = 'https://api.pluggy.ai';

type PluggyAuthResponse = {
  apiKey?: string;
  accessToken?: string;
};

type PluggyConnectTokenResponse = {
  accessToken?: string;
  connectToken?: string;
};

type PluggyAccount = {
  id: string;
};

type PluggyTransaction = {
  id: string;
  description?: string;
  descriptionRaw?: string | null;
  amount: number;
  date: string;
  type?: 'DEBIT' | 'CREDIT' | string | null;
  status?: 'PENDING' | 'POSTED' | string | null;
  accountId?: string;
};

type PluggyListResponse<T> = {
  results?: T[];
  next?: string | null;
};

type SyncPluggyTransactionsInput = {
  itemId: string;
  accountId?: string;
  transactionIds?: string[];
  createdAtFrom?: string;
  clientUserId?: string;
};

async function pluggyFetch<T>(
  pathOrUrl: string,
  options: RequestInit = {}
): Promise<T> {
  const url = pathOrUrl.startsWith('http')
    ? pathOrUrl
    : `${PLUGGY_BASE_URL}${pathOrUrl}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const text = await response.text();
  const body = text ? JSON.parse(text) : {};

  if (!response.ok) {
    const message =
      body?.message || body?.error || `Pluggy request failed with status ${response.status}`;
    throw new Error(message);
  }

  return body as T;
}

export async function getPluggyApiKey(): Promise<string> {
  const clientId = process.env.PLUGGY_CLIENT_ID;
  const clientSecret = process.env.PLUGGY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('PLUGGY_CLIENT_ID e PLUGGY_CLIENT_SECRET devem estar configurados');
  }

  const auth = await pluggyFetch<PluggyAuthResponse>('/auth', {
    method: 'POST',
    body: JSON.stringify({ clientId, clientSecret }),
  });

  const apiKey = auth.apiKey || auth.accessToken;
  if (!apiKey) {
    throw new Error('Resposta de autenticacao da Pluggy nao retornou API key');
  }

  return apiKey;
}

export async function createPluggyConnectToken(userId: string) {
  const apiKey = await getPluggyApiKey();
  const webhookUrl = process.env.PLUGGY_WEBHOOK_URL;
  const secureWebhookUrl = webhookUrl?.startsWith('https://') ? webhookUrl : undefined;

  const token = await pluggyFetch<PluggyConnectTokenResponse>('/connect_token', {
    method: 'POST',
    headers: { 'X-API-KEY': apiKey },
    body: JSON.stringify({
      options: {
        clientUserId: userId,
        avoidDuplicates: true,
        ...(secureWebhookUrl ? { webhookUrl: secureWebhookUrl } : {}),
      },
    }),
  });

  const accessToken = token.accessToken || token.connectToken;
  if (!accessToken) {
    throw new Error('Resposta da Pluggy nao retornou connect token');
  }

  return { accessToken };
}

export async function savePluggyItem(userId: string, itemId: string) {
  const existing = await prisma.pluggyItem.findUnique({ where: { itemId } });
  if (existing && existing.userId !== userId) {
    throw new Error('Conexao Pluggy pertence a outro usuario');
  }

  // Verify ownership against Pluggy before accepting a client-supplied item ID.
  const apiKey = await getPluggyApiKey();
  const item = await pluggyFetch<{ clientUserId?: string }>(
    `/items/${encodeURIComponent(itemId)}`,
    { headers: { 'X-API-KEY': apiKey } }
  );
  if (item.clientUserId !== userId) {
    throw new Error('Conexao Pluggy nao pertence ao usuario autenticado');
  }

  const saved = await prisma.pluggyItem.upsert({
    where: { itemId },
    update: {},
    create: { itemId, userId, status: 'connected' },
  });
  if (saved.userId !== userId) {
    throw new Error('Conexao Pluggy pertence a outro usuario');
  }
  return saved;
}

async function listPluggyAccounts(apiKey: string, itemId: string) {
  const accounts = await pluggyFetch<PluggyListResponse<PluggyAccount>>(
    `/accounts?itemId=${encodeURIComponent(itemId)}`,
    { headers: { 'X-API-KEY': apiKey } }
  );

  return accounts.results || [];
}

async function listPluggyTransactions(
  apiKey: string,
  accountId: string,
  params: { ids?: string[]; createdAtFrom?: string } = {}
) {
  const all: PluggyTransaction[] = [];
  const query = new URLSearchParams({ accountId });

  if (params.ids?.length) {
    query.set('ids', params.ids.join(','));
  }

  if (params.createdAtFrom) {
    query.set('createdAtFrom', params.createdAtFrom);
  }

  let nextPath: string | null = `/v2/transactions?${query.toString()}`;

  while (nextPath) {
    const page: PluggyListResponse<PluggyTransaction> = await pluggyFetch(nextPath, {
      headers: { 'X-API-KEY': apiKey },
    });
    all.push(...(page.results || []));
    nextPath = page.next ? `/v2/transactions${page.next}` : null;
  }

  return all;
}

function mapPluggyMovement(transaction: PluggyTransaction) {
  const movement =
    transaction.type === 'CREDIT' || (!transaction.type && transaction.amount > 0)
      ? 'income'
      : 'expense';
  const absAmount = Math.abs(transaction.amount);

  return {
    type: movement,
    amount: movement === 'income' ? absAmount : -absAmount,
    status: transaction.status === 'PENDING' ? 'pending' : 'completed',
  };
}

export async function syncPluggyTransactions(input: SyncPluggyTransactionsInput) {
  const storedItem = await prisma.pluggyItem.findUnique({
    where: { itemId: input.itemId },
    select: { userId: true },
  });
  const userId = storedItem?.userId;
  if (!userId) {
    throw new Error(`Conexao Pluggy sem usuario vinculado: ${input.itemId}`);
  }

  if (input.clientUserId && input.clientUserId !== userId) {
    throw new Error('Conexao Pluggy pertence a outro usuario');
  }

  return withUserFinancialPrisma(userId, async (prisma) => {
  const apiKey = await getPluggyApiKey();
  const accounts = await listPluggyAccounts(apiKey, input.itemId);
  if (input.accountId && !accounts.some(account => account.id === input.accountId)) {
    throw new Error('Conta Pluggy nao pertence a conexao informada');
  }
  const accountIds = input.accountId ? [input.accountId] : accounts.map(account => account.id);

  let imported = 0;
  let updated = 0;

  for (const accountId of accountIds) {
    const chunks = input.transactionIds?.length
      ? Array.from({ length: Math.ceil(input.transactionIds.length / 500) }, (_, index) =>
          input.transactionIds!.slice(index * 500, index * 500 + 500)
        )
      : [undefined];

    for (const ids of chunks) {
      const transactions = await listPluggyTransactions(apiKey, accountId, {
        ids,
        createdAtFrom: input.createdAtFrom,
      });

      for (const transaction of transactions) {
        const movement = mapPluggyMovement(transaction);
        const existing = await prisma.transaction.findUnique({
          where: { pluggyTransactionId: transaction.id },
          select: { id: true, userId: true },
        });

        if (existing && existing.userId !== userId) {
          throw new Error('Transacao Pluggy pertence a outro usuario');
        }
        if (transaction.accountId && transaction.accountId !== accountId) {
          throw new Error('Transacao Pluggy pertence a outra conta');
        }
        if (!Number.isFinite(transaction.amount) || Number.isNaN(new Date(transaction.date).getTime())) {
          throw new Error('Transacao Pluggy com valor ou data invalida');
        }

        await prisma.transaction.upsert({
          where: { pluggyTransactionId: transaction.id },
          update: {
            description: transaction.description || transaction.descriptionRaw || 'Transacao Pluggy',
            amount: movement.amount,
            type: movement.type,
            date: new Date(transaction.date),
            status: movement.status,
            pluggyItemId: input.itemId,
            pluggyAccountId: transaction.accountId || accountId,
          },
          create: {
            userId,
            description: transaction.description || transaction.descriptionRaw || 'Transacao Pluggy',
            amount: movement.amount,
            type: movement.type,
            date: new Date(transaction.date),
            status: movement.status,
            pluggyTransactionId: transaction.id,
            pluggyItemId: input.itemId,
            pluggyAccountId: transaction.accountId || accountId,
          },
        });

        if (existing) updated += 1;
        else imported += 1;
      }
    }
  }

  return { imported, updated };
  });
}
