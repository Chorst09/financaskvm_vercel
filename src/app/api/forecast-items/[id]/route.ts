import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const forecastItemSchema = z.object({
  description: z.string().min(1),
  amount: z.number(),
  type: z.enum(['income', 'expense']),
  category: z.string().min(1),
  date: z.string(),
  dueDate: z.string().optional(),
  creditCardId: z.string().optional(),
  explicitBankName: z.string().optional(),
  bankAccountId: z.string().optional(),
  isFixed: z.boolean().optional(),
  installmentId: z.string().optional(),
  currentInstallment: z.number().optional(),
  totalInstallments: z.number().optional(),
});

async function findItem(id: string, userId: string) {
  return queryD1One(
    `SELECT id, userId, description, amount, type, category, date, dueDate,
            creditCardId, explicitBankName, bankAccountId, isFixed,
            installmentId, currentInstallment, totalInstallments,
            createdAt, updatedAt, familyId
     FROM forecast_items
     WHERE id = ? AND userId = ?
     LIMIT 1`,
    [id, userId]
  );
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
    const validatedData = forecastItemSchema.parse(body);

    const existingItem = await findItem(id, user.id);

    if (!existingItem) {
      return NextResponse.json({ error: 'Previsão não encontrada' }, { status: 404 });
    }

    const updated = await executeD1(
      `UPDATE forecast_items
       SET description = ?, amount = ?, type = ?, category = ?, date = ?, dueDate = ?,
           creditCardId = ?, explicitBankName = ?, bankAccountId = ?, isFixed = ?,
           installmentId = ?, currentInstallment = ?, totalInstallments = ?, updatedAt = ?
       WHERE id = ? AND userId = ?`,
      [
        validatedData.description,
        validatedData.amount,
        validatedData.type,
        validatedData.category,
        new Date(validatedData.date).toISOString(),
        validatedData.dueDate ? new Date(validatedData.dueDate).toISOString() : null,
        validatedData.creditCardId || null,
        validatedData.explicitBankName || null,
        validatedData.bankAccountId || null,
        validatedData.isFixed ? 1 : 0,
        validatedData.installmentId || null,
        validatedData.currentInstallment ?? null,
        validatedData.totalInstallments ?? null,
        new Date().toISOString(),
        id,
        user.id,
      ]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar previsão');
    }

    const item = await findItem(id, user.id);
    return NextResponse.json(item);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao atualizar previsão (D1):', error);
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
    const { searchParams } = new URL(request.url);
    const deleteAllRelated = searchParams.get('deleteAllRelated') === 'true';

    const existingItem = await findItem(id, user.id);

    if (!existingItem) {
      return NextResponse.json({ error: 'Previsão não encontrada' }, { status: 404 });
    }

    if (deleteAllRelated && existingItem.installmentId) {
      const deleted = await executeD1(
        `DELETE FROM forecast_items
         WHERE userId = ?
           AND installmentId = ?
           AND COALESCE(currentInstallment, 1) >= ?`,
        [user.id, existingItem.installmentId, existingItem.currentInstallment || 1]
      );

      if (!deleted.success) {
        throw new Error(deleted.error || 'Erro ao excluir previsões relacionadas');
      }
    } else {
      const deleted = await executeD1(
        `DELETE FROM forecast_items
         WHERE id = ? AND userId = ?`,
        [id, user.id]
      );

      if (!deleted.success) {
        throw new Error(deleted.error || 'Erro ao excluir previsão');
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao excluir previsão (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
