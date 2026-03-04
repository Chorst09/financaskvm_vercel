import { NextRequest, NextResponse } from 'next/server';
import { queryD1All, queryD1One, executeD1 } from '@/lib/d1-client';
import { toUtcNoonDate } from '@/lib/transaction-helpers';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const bulkTransactionSchema = z.object({
  transactions: z.array(
    z.object({
      description: z.string().min(1, 'Descrição é obrigatória'),
      amount: z.number(),
      type: z.enum(['income', 'expense']),
      date: z.string().datetime(),
      categoryId: z.string().optional(),
      bankAccountId: z.string().optional(),
      creditCardId: z.string().optional(),
      status: z.enum(['pending', 'completed', 'cancelled', 'paid']).default('completed'),
    })
  ),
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

async function fetchTransactionsByIds(userId: string, ids: string[]) {
  if (ids.length === 0) return [];

  const placeholders = ids.map(() => '?').join(', ');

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
     WHERE t.userId = ? AND t.id IN (${placeholders})
     ORDER BY datetime(t.date) DESC`,
    [userId, ...ids]
  );

  return rows.map(mapTransactionRow);
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = bulkTransactionSchema.parse(body);

    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[],
      createdTransactionIds: [] as string[],
    };

    const accountDeltas = new Map<string, number>();

    for (let i = 0; i < validatedData.transactions.length; i++) {
      const transactionData = validatedData.transactions[i];

      try {
        if (transactionData.categoryId) {
          await ensureCategory(transactionData.categoryId, user.id);
        }

        if (transactionData.bankAccountId) {
          await ensureBankAccount(transactionData.bankAccountId, user.id);
        }

        if (transactionData.creditCardId) {
          await ensureCreditCard(transactionData.creditCardId, user.id);
        }

        const normalizedStatus =
          transactionData.status === 'paid' ? 'completed' : transactionData.status;

        const signedAmount = transactionData.type === 'income'
          ? Math.abs(transactionData.amount)
          : -Math.abs(transactionData.amount);

        const id = crypto.randomUUID();
        const now = new Date().toISOString();

        const inserted = await executeD1(
          `INSERT INTO transactions (
             id, userId, description, amount, type, date, status,
             categoryId, bankAccountId, creditCardId, createdAt, updatedAt
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id,
            user.id,
            transactionData.description,
            signedAmount,
            transactionData.type,
            toUtcNoonDate(transactionData.date).toISOString(),
            normalizedStatus,
            transactionData.categoryId || null,
            transactionData.bankAccountId || null,
            transactionData.creditCardId || null,
            now,
            now,
          ]
        );

        if (!inserted.success) {
          throw new Error(inserted.error || 'Erro ao criar transação');
        }

        if (transactionData.bankAccountId && normalizedStatus === 'completed') {
          accountDeltas.set(
            transactionData.bankAccountId,
            (accountDeltas.get(transactionData.bankAccountId) || 0) + signedAmount
          );
        }

        results.success++;
        results.createdTransactionIds.push(id);
      } catch (error) {
        results.failed++;
        results.errors.push(
          `Transação ${i + 1}: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
        );
      }
    }

    for (const [accountId, delta] of accountDeltas) {
      await incrementBankAccountBalance(accountId, user.id, delta);
    }

    const createdTransactions = await fetchTransactionsByIds(user.id, results.createdTransactionIds);

    return NextResponse.json(
      {
        message: 'Importação em lote concluída',
        results: {
          total: validatedData.transactions.length,
          success: results.success,
          failed: results.failed,
          errors: results.errors,
        },
        transactions: createdTransactions,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro na importação em lote (D1):', error);
    return NextResponse.json(
      { error: 'Erro na importação em lote' },
      { status: 500 }
    );
  }
}
