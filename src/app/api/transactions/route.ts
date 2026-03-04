import { NextRequest, NextResponse } from 'next/server';
import { queryD1All, queryD1One, executeD1 } from '@/lib/d1-client';
import { parseDateRangeBoundary, toUtcNoonDate } from '@/lib/transaction-helpers';
import { ensureSessionUserExists, getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const transactionSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  amount: z.number().positive('Valor deve ser positivo'),
  type: z.enum(['income', 'expense']),
  date: z.string().datetime(),
  categoryId: z.string().optional(),
  categoryName: z.string().optional(),
  bankAccountId: z.string().optional(),
  creditCardId: z.string().optional(),
  status: z.enum(['pending', 'completed', 'cancelled', 'paid']).default('completed'),
});

function mapTransactionRow(row: any) {
  return {
    id: row.id,
    userId: row.userId,
    description: row.description,
    amount: Number(row.amount || 0),
    type: row.type,
    date: row.date,
    status: row.status,
    categoryId: row.categoryId,
    bankAccountId: row.bankAccountId,
    creditCardId: row.creditCardId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    familyId: row.familyId ?? null,
    category: row.category_id
      ? {
          id: row.category_id,
          userId: row.category_userId,
          name: row.category_name,
          type: row.category_type,
          color: row.category_color,
          icon: row.category_icon,
          createdAt: row.category_createdAt,
          updatedAt: row.category_updatedAt,
          familyId: row.category_familyId ?? null,
        }
      : null,
    bankAccount: row.bank_id
      ? {
          id: row.bank_id,
          name: row.bank_name,
          accountNumber: row.bank_accountNumber,
        }
      : null,
    creditCard: row.card_id
      ? {
          id: row.card_id,
          name: row.card_name,
          cardNumber: row.card_cardNumber,
        }
      : null,
  };
}

async function fetchTransactions(userId: string, whereSql = '', params: any[] = []) {
  const rows = await queryD1All(
    `SELECT
       t.id,
       t.userId,
       t.description,
       t.amount,
       t.type,
       t.date,
       t.status,
       t.categoryId,
       t.bankAccountId,
       t.creditCardId,
       t.createdAt,
       t.updatedAt,
       t.familyId,
       c.id as category_id,
       c.userId as category_userId,
       c.name as category_name,
       c.type as category_type,
       c.color as category_color,
       c.icon as category_icon,
       c.createdAt as category_createdAt,
       c.updatedAt as category_updatedAt,
       c.familyId as category_familyId,
       ba.id as bank_id,
       ba.name as bank_name,
       ba.accountNumber as bank_accountNumber,
       cc.id as card_id,
       cc.name as card_name,
       cc.cardNumber as card_cardNumber
     FROM transactions t
     LEFT JOIN categories c ON c.id = t.categoryId
     LEFT JOIN bank_accounts ba ON ba.id = t.bankAccountId
     LEFT JOIN credit_cards cc ON cc.id = t.creditCardId
     WHERE t.userId = ? ${whereSql}
     ORDER BY datetime(t.date) DESC`,
    [userId, ...params]
  );

  return rows.map(mapTransactionRow);
}

async function fetchTransactionById(userId: string, id: string) {
  const rows = await fetchTransactions(userId, 'AND t.id = ?', [id]);
  return rows[0] || null;
}

async function ensureCategory(categoryId: string, userId: string) {
  const category = await queryD1One(
    `SELECT id FROM categories WHERE id = ? AND userId = ?`,
    [categoryId, userId]
  );

  if (!category) {
    throw new Error('Categoria não encontrada');
  }
}

async function ensureBankAccount(bankAccountId: string, userId: string) {
  const account = await queryD1One(
    `SELECT id FROM bank_accounts WHERE id = ? AND userId = ?`,
    [bankAccountId, userId]
  );

  if (!account) {
    throw new Error('Conta bancária não encontrada');
  }
}

async function ensureCreditCard(creditCardId: string, userId: string) {
  const card = await queryD1One(
    `SELECT id FROM credit_cards WHERE id = ? AND userId = ?`,
    [creditCardId, userId]
  );

  if (!card) {
    throw new Error('Cartão de crédito não encontrado');
  }
}

async function resolveCategoryId(
  userId: string,
  type: 'income' | 'expense',
  categoryId?: string,
  categoryName?: string
): Promise<string | undefined> {
  if (categoryId) {
    await ensureCategory(categoryId, userId);
    return categoryId;
  }

  if (!categoryName) {
    return undefined;
  }

  const existing = await queryD1One(
    `SELECT id FROM categories WHERE userId = ? AND name = ? LIMIT 1`,
    [userId, categoryName]
  );

  if (existing?.id) {
    return existing.id;
  }

  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  const inserted = await executeD1(
    `INSERT INTO categories (id, userId, name, type, color, icon, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, userId, categoryName, type, '#3b82f6', 'HelpCircle', now, now]
  );

  if (!inserted.success) {
    throw new Error(inserted.error || 'Erro ao criar categoria');
  }

  return id;
}

async function incrementBankAccountBalance(
  bankAccountId: string,
  userId: string,
  delta: number
) {
  if (!bankAccountId || !delta) return;

  const now = new Date().toISOString();
  const updated = await executeD1(
    `UPDATE bank_accounts
     SET balance = COALESCE(balance, 0) + ?, updatedAt = ?
     WHERE id = ? AND userId = ?`,
    [delta, now, bankAccountId, userId]
  );

  if (!updated.success) {
    throw new Error(updated.error || 'Erro ao atualizar saldo da conta');
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const categoryId = searchParams.get('categoryId');

    const filters: string[] = [];
    const params: any[] = [];

    if (startDate && endDate) {
      const parsedStartDate = parseDateRangeBoundary(startDate, 'start');
      const parsedEndDate = parseDateRangeBoundary(endDate, 'end');

      if (!parsedStartDate || !parsedEndDate) {
        return NextResponse.json(
          { error: 'Período inválido. Use datas válidas.' },
          { status: 400 }
        );
      }

      filters.push('AND datetime(t.date) >= datetime(?) AND datetime(t.date) <= datetime(?)');
      params.push(parsedStartDate.toISOString(), parsedEndDate.toISOString());
    }

    if (categoryId) {
      filters.push('AND t.categoryId = ?');
      params.push(categoryId);
    }

    const transactions = await fetchTransactions(user.id, filters.join(' '), params);

    return NextResponse.json(transactions);
  } catch (error: any) {
    console.error('Erro ao buscar transações (D1):', error);
    return NextResponse.json(
      { error: 'Erro ao buscar transações', details: error?.message || 'Erro interno' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    await ensureSessionUserExists(user);

    const body = await request.json();
    const validatedData = transactionSchema.parse(body);

    const normalizedStatus = validatedData.status === 'paid' ? 'completed' : validatedData.status;

    const finalCategoryId = await resolveCategoryId(
      user.id,
      validatedData.type,
      validatedData.categoryId,
      validatedData.categoryName
    );

    if (validatedData.bankAccountId) {
      await ensureBankAccount(validatedData.bankAccountId, user.id);
    }

    if (validatedData.creditCardId) {
      await ensureCreditCard(validatedData.creditCardId, user.id);
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const signedAmount = validatedData.type === 'income'
      ? Math.abs(validatedData.amount)
      : -Math.abs(validatedData.amount);

    const inserted = await executeD1(
      `INSERT INTO transactions (
         id, userId, description, amount, type, date, status,
         categoryId, bankAccountId, creditCardId, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        validatedData.description,
        signedAmount,
        validatedData.type,
        toUtcNoonDate(validatedData.date).toISOString(),
        normalizedStatus,
        finalCategoryId || null,
        validatedData.bankAccountId || null,
        validatedData.creditCardId || null,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar transação');
    }

    if (validatedData.bankAccountId && normalizedStatus === 'completed') {
      await incrementBankAccountBalance(
        validatedData.bankAccountId,
        user.id,
        signedAmount
      );
    }

    const transaction = await fetchTransactionById(user.id, id);

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error('Erro ao criar transação (D1):', errorMessage);

    return NextResponse.json(
      { error: 'Erro ao criar transação', details: errorMessage },
      { status: 500 }
    );
  }
}
