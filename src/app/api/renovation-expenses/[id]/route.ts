import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const updateRenovationExpenseSchema = z.object({
  renovationId: z.string().min(1, 'ID da renovação é obrigatório').optional(),
  description: z.string().min(1, 'Descrição é obrigatória').optional(),
  amount: z.number().positive('Valor deve ser positivo').optional(),
  category: z.string().optional(),
  date: z.string().transform((str) => new Date(str).toISOString()).optional(),
  supplier: z.string().optional(),
  notes: z.string().optional(),
});

function formatExpense(row: any) {
  return {
    id: row.id,
    userId: row.userId,
    renovationId: row.renovationId,
    description: row.description,
    amount: Number(row.amount || 0),
    category: row.category,
    date: row.date,
    supplier: row.supplier,
    notes: row.notes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    familyId: row.familyId,
    renovation: row.renovation_id
      ? {
          id: row.renovation_id,
          name: row.renovation_name,
        }
      : undefined,
  };
}

async function findExpense(id: string, userId: string) {
  const rows = await queryD1All(
    `SELECT
       re.id,
       re.userId,
       re.renovationId,
       re.description,
       re.amount,
       re.category,
       re.date,
       re.supplier,
       re.notes,
       re.createdAt,
       re.updatedAt,
       re.familyId,
       r.id as renovation_id,
       r.name as renovation_name
     FROM renovation_expenses re
     LEFT JOIN renovations r ON r.id = re.renovationId
     WHERE re.id = ? AND re.userId = ?
     LIMIT 1`,
    [id, userId]
  );

  return rows[0] || null;
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = updateRenovationExpenseSchema.parse(body);

    const existingExpense = await queryD1One(
      `SELECT id FROM renovation_expenses WHERE id = ? AND userId = ? LIMIT 1`,
      [id, user.id]
    );

    if (!existingExpense) {
      return NextResponse.json({ error: 'Despesa de renovação não encontrada' }, { status: 404 });
    }

    if (validatedData.renovationId) {
      const renovation = await queryD1One(
        `SELECT id FROM renovations WHERE id = ? AND userId = ? LIMIT 1`,
        [validatedData.renovationId, user.id]
      );

      if (!renovation) {
        return NextResponse.json({ error: 'Renovação não encontrada' }, { status: 404 });
      }
    }

    const sets: string[] = [];
    const values: any[] = [];

    for (const key of ['renovationId', 'description', 'amount', 'category', 'date', 'supplier', 'notes'] as const) {
      if (validatedData[key] !== undefined) {
        sets.push(`${key} = ?`);
        values.push(validatedData[key]);
      }
    }

    if (sets.length === 0) {
      const unchanged = await findExpense(id, user.id);
      return NextResponse.json(formatExpense(unchanged));
    }

    sets.push('updatedAt = ?');
    values.push(new Date().toISOString());

    const updated = await executeD1(
      `UPDATE renovation_expenses
       SET ${sets.join(', ')}
       WHERE id = ? AND userId = ?`,
      [...values, id, user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar despesa de renovação');
    }

    const expense = await findExpense(id, user.id);
    return NextResponse.json(formatExpense(expense));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao atualizar despesa de renovação (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const existingExpense = await queryD1One(
      `SELECT id FROM renovation_expenses WHERE id = ? AND userId = ? LIMIT 1`,
      [id, user.id]
    );

    if (!existingExpense) {
      return NextResponse.json({ error: 'Despesa de renovação não encontrada' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM renovation_expenses WHERE id = ? AND userId = ?`,
      [id, user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar despesa de renovação');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar despesa de renovação (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
