import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1One } from '@/lib/d1-client';
import { z } from 'zod';

type UiAccountType = 'checking' | 'savings' | 'investment' | 'other';

const updateSchema = z.object({
  name: z.string().trim().min(1).optional(),
  bankName: z.string().trim().min(1).optional(),
  accountNumber: z.string().trim().min(1).optional(),
  agency: z.string().trim().optional().nullable(),
  accountType: z.string().trim().optional(),
  balance: z.coerce.number().optional(),
  accountLimit: z.preprocess(
    (value) => (value === '' ? null : value),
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

async function getSessionUserId() {
  const session = await getServerSession(authOptions);
  return session?.user?.id || null;
}

async function getAccountForUser(accountId: string, userId: string) {
  return queryD1One(
    `SELECT id, userId, name, accountNumber, agency, balance, accountLimit, accountType,
            logoKey, photoUrl, createdAt, updatedAt, familyId
     FROM bank_accounts
     WHERE id = ? AND userId = ?`,
    [accountId, userId]
  );
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const account = await getAccountForUser(id, userId);

    if (!account) {
      return NextResponse.json({ error: 'Conta nao encontrada' }, { status: 404 });
    }

    return NextResponse.json(transformAccount(account));
  } catch (error) {
    console.error('Erro ao buscar conta bancaria (D1):', error);
    return NextResponse.json({ error: 'Erro ao buscar conta bancaria' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const existingAccount = await getAccountForUser(id, userId);

    if (!existingAccount) {
      return NextResponse.json({ error: 'Conta nao encontrada' }, { status: 404 });
    }

    const body = await request.json();
    const validated = updateSchema.parse(body);

    const fields: string[] = [];
    const values: any[] = [];

    const nextName = validated.name || validated.bankName;
    if (nextName !== undefined) {
      fields.push('name = ?');
      values.push(nextName);
    }

    if (validated.accountNumber !== undefined) {
      const duplicate = await queryD1One(
        `SELECT id
         FROM bank_accounts
         WHERE userId = ? AND accountNumber = ? AND id != ?`,
        [userId, validated.accountNumber, id]
      );

      if (duplicate) {
        return NextResponse.json({ error: 'Ja existe uma conta com este numero' }, { status: 400 });
      }

      fields.push('accountNumber = ?');
      values.push(validated.accountNumber);
    }

    if (validated.agency !== undefined) {
      fields.push('agency = ?');
      values.push(validated.agency || null);
    }

    if (validated.accountType !== undefined) {
      fields.push('accountType = ?');
      values.push(mapAccountTypeToDb(validated.accountType));
    }

    if (validated.balance !== undefined) {
      fields.push('balance = ?');
      values.push(validated.balance);
    }

    if (validated.accountLimit !== undefined) {
      fields.push('accountLimit = ?');
      values.push(validated.accountLimit);
    }

    if (validated.logoKey !== undefined) {
      fields.push('logoKey = ?');
      values.push(validated.logoKey);
    }

    if (validated.photoUrl !== undefined) {
      fields.push('photoUrl = ?');
      values.push(validated.photoUrl);
    }

    if (fields.length === 0) {
      return NextResponse.json({ error: 'Nenhum campo para atualizar' }, { status: 400 });
    }

    fields.push('updatedAt = ?');
    values.push(new Date().toISOString());
    values.push(id, userId);

    const write = await executeD1(
      `UPDATE bank_accounts
       SET ${fields.join(', ')}
       WHERE id = ? AND userId = ?`,
      values
    );

    if (!write.success) {
      throw new Error(write.error || 'Falha ao atualizar conta');
    }

    const updatedAccount = await getAccountForUser(id, userId);

    return NextResponse.json(transformAccount(updatedAccount));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados invalidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao atualizar conta bancaria (D1):', error);
    return NextResponse.json({ error: 'Erro ao atualizar conta bancaria' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getSessionUserId();

    if (!userId) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const existingAccount = await getAccountForUser(id, userId);

    if (!existingAccount) {
      return NextResponse.json({ error: 'Conta nao encontrada' }, { status: 404 });
    }

    const transactionsCount = await queryD1One(
      `SELECT COUNT(*) as count
       FROM transactions
       WHERE bankAccountId = ?`,
      [id]
    );

    const count = Number(transactionsCount?.count || 0);
    if (count > 0) {
      return NextResponse.json(
        { error: `Nao e possivel excluir esta conta pois ela esta sendo usada em ${count} transacao(oes)` },
        { status: 400 }
      );
    }

    const write = await executeD1(
      `DELETE FROM bank_accounts
       WHERE id = ? AND userId = ?`,
      [id, userId]
    );

    if (!write.success) {
      throw new Error(write.error || 'Falha ao excluir conta');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao excluir conta bancaria (D1):', error);
    return NextResponse.json({ error: 'Erro ao excluir conta bancaria' }, { status: 500 });
  }
}
