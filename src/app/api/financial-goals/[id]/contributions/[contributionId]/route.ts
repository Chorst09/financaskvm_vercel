import { NextRequest, NextResponse } from 'next/server';

import { executeD1, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; contributionId: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id, contributionId } = await params;

    const goal = await queryD1One(
      `SELECT id, currentAmount
       FROM financial_goals
       WHERE id = ? AND userId = ?
       LIMIT 1`,
      [id, user.id]
    );

    if (!goal) {
      return NextResponse.json({ error: 'Meta não encontrada' }, { status: 404 });
    }

    const contribution = await queryD1One(
      `SELECT id, type, amount
       FROM financial_goal_contributions
       WHERE id = ? AND goalId = ? AND userId = ?
       LIMIT 1`,
      [contributionId, id, user.id]
    );

    if (!contribution) {
      return NextResponse.json(
        { error: 'Movimentação não encontrada' },
        { status: 404 }
      );
    }

    const revertDelta =
      contribution.type === 'withdrawal'
        ? Number(contribution.amount)
        : -Number(contribution.amount);

    const nextAmount = Number(goal.currentAmount || 0) + revertDelta;

    if (nextAmount < 0) {
      return NextResponse.json(
        { error: 'Não foi possível remover a movimentação (saldo inconsistente)' },
        { status: 400 }
      );
    }

    const deleted = await executeD1(
      `DELETE FROM financial_goal_contributions WHERE id = ?`,
      [contribution.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao remover movimentação');
    }

    const updatedGoal = await executeD1(
      `UPDATE financial_goals
       SET currentAmount = ?, updatedAt = ?
       WHERE id = ?`,
      [nextAmount, new Date().toISOString(), id]
    );

    if (!updatedGoal.success) {
      throw new Error(updatedGoal.error || 'Erro ao atualizar meta');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar contribuição da meta (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
