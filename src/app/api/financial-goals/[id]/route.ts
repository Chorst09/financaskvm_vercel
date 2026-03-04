import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { executeD1, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

const financialGoalStatusSchema = z.enum(['active', 'paused', 'achieved', 'cancelled']);

const financialGoalUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().max(500).optional(),
  targetAmount: z.number().positive().optional(),
  startDate: z.string().datetime().optional(),
  deadline: z.string().datetime().optional(),
  category: z.string().optional(),
  priority: z.number().int().min(1).max(5).optional(),
  status: financialGoalStatusSchema.optional(),
});

async function findGoal(id: string, userId: string) {
  return queryD1One(
    `SELECT id, userId, name, description, targetAmount, currentAmount, startDate, deadline,
            category, priority, status, createdAt, updatedAt, familyId
     FROM financial_goals
     WHERE id = ? AND userId = ?
     LIMIT 1`,
    [id, userId]
  );
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const goal = await findGoal(id, user.id);

    if (!goal) {
      return NextResponse.json({ error: 'Meta não encontrada' }, { status: 404 });
    }

    return NextResponse.json(goal);
  } catch (error) {
    console.error('Erro ao buscar meta (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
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
    const validatedData = financialGoalUpdateSchema.parse(body);

    const existingGoal = await findGoal(id, user.id);

    if (!existingGoal) {
      return NextResponse.json({ error: 'Meta não encontrada' }, { status: 404 });
    }

    const nextStartDate = validatedData.startDate
      ? new Date(validatedData.startDate)
      : new Date(existingGoal.startDate);

    const nextDeadline = validatedData.deadline
      ? new Date(validatedData.deadline)
      : new Date(existingGoal.deadline);

    if (nextStartDate > nextDeadline) {
      return NextResponse.json(
        { error: 'A data limite deve ser igual ou posterior à data inicial' },
        { status: 400 }
      );
    }

    const sets: string[] = [];
    const values: any[] = [];

    for (const key of ['name', 'description', 'targetAmount', 'category', 'priority', 'status'] as const) {
      if (validatedData[key] !== undefined) {
        sets.push(`${key} = ?`);
        values.push(validatedData[key]);
      }
    }

    if (validatedData.startDate !== undefined) {
      sets.push('startDate = ?');
      values.push(new Date(validatedData.startDate).toISOString());
    }

    if (validatedData.deadline !== undefined) {
      sets.push('deadline = ?');
      values.push(new Date(validatedData.deadline).toISOString());
    }

    if (sets.length === 0) {
      return NextResponse.json(existingGoal);
    }

    sets.push('updatedAt = ?');
    values.push(new Date().toISOString());

    const updated = await executeD1(
      `UPDATE financial_goals
       SET ${sets.join(', ')}
       WHERE id = ? AND userId = ?`,
      [...values, id, user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar meta');
    }

    const goal = await findGoal(id, user.id);
    return NextResponse.json(goal);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao atualizar meta (D1):', error);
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

    const existingGoal = await findGoal(id, user.id);

    if (!existingGoal) {
      return NextResponse.json({ error: 'Meta não encontrada' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM financial_goals WHERE id = ? AND userId = ?`,
      [id, user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar meta');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar meta (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
