import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/api-session';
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
    (v) => (v === '' || v === undefined ? null : v),
    z.coerce.number().nullable().optional()
  ),
  logoKey: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? null : v),
    z.string().nullable().optional()
  ),
  photoUrl: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? null : v),
    z.string().nullable().optional()
  ),
});

function mapAccountTypeToDb(type?: string | null): string {
  const n = (type || '').trim().toLowerCase();
  if (n === 'savings' || n === 'poupanca' || n === 'poupança') return 'poupanca';
  if (n === 'investment' || n === 'investimento') return 'investimento';
  return 'corrente';
}

function mapAccountTypeToUi(type?: string | null): UiAccountType {
  const n = (type || '').trim().toLowerCase();
  if (n === 'corrente' || n === 'checking') return 'checking';
  if (n === 'poupanca' || n === 'poupança' || n === 'savings') return 'savings';
  if (n === 'investimento' || n === 'investment') return 'investment';
  return 'other';
}

function transformAccount(account: any) {
  return {
    ...account,
    accountType: mapAccountTypeToUi(account.accountType),
    bankName: account.name,
    transactionsCount: Number(account._count?.transactions ?? 0),
  };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

    const accounts = await prisma.bankAccount.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { transactions: true } },
      },
    });

    return NextResponse.json(accounts.map(transformAccount));
  } catch (error: any) {
    console.error('Erro ao buscar contas bancarias:', error);
    return NextResponse.json({ error: 'Erro ao buscar contas bancarias' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

    const body = await request.json();
    const validated = createSchema.parse(body);

    const name = validated.name || validated.bankName;
    if (!name) return NextResponse.json({ error: 'Nome da conta e obrigatorio' }, { status: 400 });

    const existing = await prisma.bankAccount.findFirst({
      where: { userId: user.id, accountNumber: validated.accountNumber },
    });

    if (existing) return NextResponse.json({ error: 'Ja existe uma conta com este numero' }, { status: 400 });

    const account = await prisma.bankAccount.create({
      data: {
        userId: user.id,
        name,
        accountNumber: validated.accountNumber,
        agency: validated.agency || null,
        balance: validated.balance,
        accountLimit: validated.accountLimit ?? null,
        accountType: mapAccountTypeToDb(validated.accountType),
        logoKey: validated.logoKey ?? null,
        photoUrl: validated.photoUrl ?? null,
      },
      include: { _count: { select: { transactions: true } } },
    });

    return NextResponse.json(transformAccount(account), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados invalidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar conta bancaria:', error);
    return NextResponse.json({ error: 'Erro ao criar conta bancaria' }, { status: 500 });
  }
}
