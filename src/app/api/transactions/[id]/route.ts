import { NextRequest, NextResponse } from 'next/server';
import { queryD1All, queryD1One, executeD1 } from '@/lib/d1-client';
import { toUtcNoonDate } from '@/lib/transaction-helpers';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const transactionUpdateSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória').optional(),
  amount: z.number().positive('Valor deve ser positivo').optional(),
  type: z.enum(['income', 'expense']).optional(),
  date: z.string().datetime().optional(),
  categoryId: z.string().optional(),
  categoryName: z.string().optional(),
  bankAccountId: z.string().optional(),
  creditCardId: z.string().optional(),
  status: z.enum(['pending', 'completed', 'cancelled', 'paid']).optional(),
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

async function fetchTransactionById(userId: string, id: string) {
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
     WHERE t.userId = ? AND t.id = ?
     LIMIT 1`,
    [userId, id]
  );

  return rows[0] ? mapTransactionRow(rows[0]) : null;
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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const transaction = await fetchTransactionById(user.id, id);

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transação não encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json(transaction);
  } catch (error) {
    console.error('Erro ao buscar transação (D1):', error);
    return NextResponse.json(
      { error: 'Erro ao buscar transação' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = transactionUpdateSchema.parse(body);

    const existingTransaction = await queryD1One(
      `SELECT id, userId, amount, type, status, bankAccountId
       FROM transactions
       WHERE id = ? AND userId = ?
       LIMIT 1`,
      [id, user.id]
    );

    if (!existingTransaction) {
      return NextResponse.json(
        { error: 'Transação não encontrada' },
        { status: 404 }
      );
    }

    const nextType = (validatedData.type || existingTransaction.type) as 'income' | 'expense';

    const finalCategoryId = await resolveCategoryId(
      user.id,
      nextType,
      validatedData.categoryId,
      validatedData.categoryName
    );

    if (validatedData.bankAccountId) {
      await ensureBankAccount(validatedData.bankAccountId, user.id);
    }

    if (validatedData.creditCardId) {
      await ensureCreditCard(validatedData.creditCardId, user.id);
    }

    const normalizedStatus = validatedData.status === 'paid' ? 'completed' : validatedData.status;

    let nextAmount = Number(existingTransaction.amount || 0);

    if (validatedData.amount !== undefined) {
      nextAmount = nextType === 'income'
        ? Math.abs(validatedData.amount)
        : -Math.abs(validatedData.amount);
    } else if (validatedData.type !== undefined) {
      nextAmount = validatedData.type === 'income'
        ? Math.abs(nextAmount)
        : -Math.abs(nextAmount);
    }

    const sets: string[] = [];
    const values: any[] = [];

    if (validatedData.description !== undefined) {
      sets.push('description = ?');
      values.push(validatedData.description);
    }

    if (validatedData.amount !== undefined || validatedData.type !== undefined) {
      sets.push('amount = ?');
      values.push(nextAmount);
    }

    if (validatedData.type !== undefined) {
      sets.push('type = ?');
      values.push(validatedData.type);
    }

    if (validatedData.date !== undefined) {
      sets.push('date = ?');
      values.push(toUtcNoonDate(validatedData.date).toISOString());
    }

    if (validatedData.status !== undefined) {
      sets.push('status = ?');
      values.push(normalizedStatus);
    }

    if (validatedData.categoryId !== undefined || validatedData.categoryName !== undefined) {
      sets.push('categoryId = ?');
      values.push(finalCategoryId || null);
    }

    if (validatedData.bankAccountId !== undefined) {
      sets.push('bankAccountId = ?');
      values.push(validatedData.bankAccountId || null);
    }

    if (validatedData.creditCardId !== undefined) {
      sets.push('creditCardId = ?');
      values.push(validatedData.creditCardId || null);
    }

    if (sets.length === 0) {
      const unchanged = await fetchTransactionById(user.id, id);
      return NextResponse.json(unchanged);
    }

    const oldContribution =
      existingTransaction.bankAccountId && existingTransaction.status === 'completed'
        ? Number(existingTransaction.amount || 0)
        : 0;

    const nextBankAccountId =
      validatedData.bankAccountId !== undefined
        ? validatedData.bankAccountId || null
        : existingTransaction.bankAccountId || null;

    const nextStatus =
      validatedData.status !== undefined
        ? normalizedStatus
        : existingTransaction.status;

    const nextContribution =
      nextBankAccountId && nextStatus === 'completed'
        ? Number(nextAmount)
        : 0;

    sets.push('updatedAt = ?');
    values.push(new Date().toISOString());

    const updated = await executeD1(
      `UPDATE transactions
       SET ${sets.join(', ')}
       WHERE id = ? AND userId = ?`,
      [...values, id, user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar transação');
    }

    if ((existingTransaction.bankAccountId || nextBankAccountId) && oldContribution !== nextContribution) {
      if (existingTransaction.bankAccountId === nextBankAccountId) {
        await incrementBankAccountBalance(
          nextBankAccountId,
          user.id,
          nextContribution - oldContribution
        );
      } else {
        if (existingTransaction.bankAccountId) {
          await incrementBankAccountBalance(
            existingTransaction.bankAccountId,
            user.id,
            -oldContribution
          );
        }

        if (nextBankAccountId) {
          await incrementBankAccountBalance(
            nextBankAccountId,
            user.id,
            nextContribution
          );
        }
      }
    }

    const transaction = await fetchTransactionById(user.id, id);
    return NextResponse.json(transaction);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao atualizar transação (D1):', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar transação' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const existingTransaction = await queryD1One(
      `SELECT id, amount, status, bankAccountId
       FROM transactions
       WHERE id = ? AND userId = ?
       LIMIT 1`,
      [id, user.id]
    );

    if (!existingTransaction) {
      return NextResponse.json(
        { error: 'Transação não encontrada' },
        { status: 404 }
      );
    }

    const removed = await executeD1(
      `DELETE FROM transactions WHERE id = ? AND userId = ?`,
      [id, user.id]
    );

    if (!removed.success) {
      throw new Error(removed.error || 'Erro ao excluir transação');
    }

    if (existingTransaction.bankAccountId && existingTransaction.status === 'completed') {
      await incrementBankAccountBalance(
        existingTransaction.bankAccountId,
        user.id,
        -Number(existingTransaction.amount || 0)
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Transação excluída com sucesso',
    });
  } catch (error) {
    console.error('Erro ao excluir transação (D1):', error);
    return NextResponse.json(
      { error: 'Erro ao excluir transação' },
      { status: 500 }
    );
  }
}
