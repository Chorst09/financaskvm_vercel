import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-d1';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';
import { z } from 'zod';

type UiAccountType = 'checking' | 'savings' | 'investment' | 'other';

const createSchema = z.object({
  name: z.string().trim().min(1).optional(),
  bankName: z.string().trim().min(1).optional(),
  accountNumber: z.string().trim().min(1, 'Numero da conta e obrigatorio'),
  agency: z.string().trim().optional().nullable(),
  accountType: z.string().trim().optional(),
  balance: z.coerce.number().default(0),
  accountLimit: z.preprocess(
    (value) => (value === '' || value === undefined ? null : value),
    z.coerce.number().nullable().optional()
  ),
  logoKey: z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? null : value),
    z.string().nullable().optional()
  ),
  photoUrl: z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? null : value),
    z.string().nullable().optional()
  ),
});

function mapAccountTypeToDb(type?: string | null): string {
  const normalized = (type || '').trim().toLowerCase();

  const map: Record<string, string> = {
    checking: 'corrente',
    corrente: 'corrente',
    savings: 'poupanca',
    'poupanca': 'poupanca',
    'poupança': 'poupanca',
    investment: 'investimento',
    investimento: 'investimento',
    other: 'corrente',
    outro: 'corrente',
  };

  return map[normalized] || 'corrente';
}

function mapAccountTypeToUi(type?: string | null): UiAccountType {
  const normalized = (type || '').trim().toLowerCase();

  if (normalized === 'corrente' || normalized === 'checking') return 'checking';
  if (normalized === 'poupanca' || normalized === 'poupança' || normalized === 'savings') return 'savings';
  if (normalized === 'investimento' || normalized === 'investment') return 'investment';

  return 'other';
}

function transformAccount(row: any) {
  return {
    ...row,
    accountType: mapAccountTypeToUi(row.accountType),
    bankName: row.name,
  };
}

async function getSessionUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const role = ((session.user as any).role as string | undefined) || 'user';

  return {
    id: session.user.id,
    email: session.user.email || null,
    name: session.user.name || 'Usuario',
    role,
  };
}

async function ensureUser(user: { id: string; email: string | null; name: string; role: string }) {
  const existing = await queryD1One('SELECT id FROM users WHERE id = ?', [user.id]);
  if (existing) return;

  if (!user.email) {
    throw new Error('Sessao sem email para criar usuario em D1');
  }

  const now = new Date().toISOString();
  await executeD1(
    `INSERT INTO users (id, email, name, role, status, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [user.id, user.email.trim().toLowerCase(), user.name, user.role, 'active', now, now]
  );
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const accounts = await queryD1All(
      `SELECT
         ba.id,
         ba.userId,
         ba.name,
         ba.accountNumber,
         ba.agency,
         ba.balance,
         ba.accountLimit,
         ba.accountType,
         ba.logoKey,
         ba.photoUrl,
         ba.createdAt,
         ba.updatedAt,
         ba.familyId,
         (SELECT COUNT(*) FROM transactions t WHERE t.bankAccountId = ba.id) as transactionsCount
       FROM bank_accounts ba
       WHERE ba.userId = ?
       ORDER BY datetime(ba.createdAt) DESC`,
      [user.id]
    );

    return NextResponse.json(accounts.map(transformAccount));
  } catch (error) {
    console.error('Erro ao buscar contas bancarias (D1):', error);
    return NextResponse.json({ error: 'Erro ao buscar contas bancarias' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    await ensureUser(user);

    const body = await request.json();
    const validated = createSchema.parse(body);

    const name = validated.name || validated.bankName;
    if (!name) {
      return NextResponse.json({ error: 'Nome da conta e obrigatorio' }, { status: 400 });
    }

    const existing = await queryD1One(
      `SELECT id
       FROM bank_accounts
       WHERE userId = ? AND accountNumber = ?`,
      [user.id, validated.accountNumber]
    );

    if (existing) {
      return NextResponse.json({ error: 'Ja existe uma conta com este numero' }, { status: 400 });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const write = await executeD1(
      `INSERT INTO bank_accounts (
         id, userId, name, accountNumber, agency, balance, accountLimit,
         accountType, logoKey, photoUrl, createdAt, updatedAt
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        name,
        validated.accountNumber,
        validated.agency || null,
        validated.balance,
        validated.accountLimit ?? null,
        mapAccountTypeToDb(validated.accountType),
        validated.logoKey ?? null,
        validated.photoUrl ?? null,
        now,
        now,
      ]
    );

    if (!write.success) {
      throw new Error(write.error || 'Falha ao inserir conta');
    }

    const account = await queryD1One(
      `SELECT id, userId, name, accountNumber, agency, balance, accountLimit, accountType,
              logoKey, photoUrl, createdAt, updatedAt, familyId
       FROM bank_accounts
       WHERE id = ? AND userId = ?`,
      [id, user.id]
    );

    return NextResponse.json(transformAccount(account), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados invalidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao criar conta bancaria (D1):', error);
    return NextResponse.json({ error: 'Erro ao criar conta bancaria' }, { status: 500 });
  }
}
