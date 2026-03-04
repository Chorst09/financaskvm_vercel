import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

const contributionSchema = z.object({
  date: z.string().datetime(),
  description: z.string().min(2).max(100),
  amount: z.number().positive(),
  type: z.enum(['contribution', 'withdrawal']),
});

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

    const goal = await queryD1One(
      `SELECT id FROM financial_goals WHERE id = ? AND userId = ? LIMIT 1`,
      [id, user.id]
    );

    if (!goal) {
      return NextResponse.json({ error: 'Meta não encontrada' }, { status: 404 });
    }

    const contributions = await queryD1All(
      `SELECT id, userId, goalId, date, type, amount, description, createdAt, updatedAt, familyId
       FROM financial_goal_contributions
       WHERE goalId = ? AND userId = ?
       ORDER BY datetime(date) DESC`,
      [id, user.id]
    );

    return NextResponse.json(contributions);
  } catch (error) {
    console.error('Erro ao buscar contribuições da meta (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(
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
    const validatedData = contributionSchema.parse(body);

    const goal = await queryD1One(
      `SELECT id, currentAmount, familyId
       FROM financial_goals
       WHERE id = ? AND userId = ?
       LIMIT 1`,
      [id, user.id]
    );

    if (!goal) {
      return NextResponse.json({ error: 'Meta não encontrada' }, { status: 404 });
    }

    const delta = validatedData.type === 'withdrawal' ? -validatedData.amount : validatedData.amount;
    const nextAmount = Number(goal.currentAmount || 0) + delta;

    if (nextAmount < 0) {
      return NextResponse.json(
        { error: 'Saldo insuficiente na meta para realizar a retirada' },
        { status: 400 }
      );
    }

    const contributionId = crypto.randomUUID();
    const now = new Date().toISOString();

    const inserted = await executeD1(
      `INSERT INTO financial_goal_contributions (
         id, userId, goalId, familyId, date, type, amount, description, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        contributionId,
        user.id,
        id,
        goal.familyId || null,
        new Date(validatedData.date).toISOString(),
        validatedData.type,
        validatedData.amount,
        validatedData.description,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar movimentação da meta');
    }

    const updatedGoal = await executeD1(
      `UPDATE financial_goals
       SET currentAmount = ?, updatedAt = ?
       WHERE id = ? AND userId = ?`,
      [nextAmount, now, id, user.id]
    );

    if (!updatedGoal.success) {
      throw new Error(updatedGoal.error || 'Erro ao atualizar saldo da meta');
    }

    const contribution = await queryD1One(
      `SELECT id, userId, goalId, date, type, amount, description, createdAt, updatedAt, familyId
       FROM financial_goal_contributions
       WHERE id = ?`,
      [contributionId]
    );

    const goalUpdated = await queryD1One(
      `SELECT id, userId, name, description, targetAmount, currentAmount, startDate, deadline,
              category, priority, status, createdAt, updatedAt, familyId
       FROM financial_goals
       WHERE id = ?`,
      [id]
    );

    return NextResponse.json({ contribution, goal: goalUpdated }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Erro ao criar contribuição da meta (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
