import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// DELETE - Remover uma contribuição/retirada de uma meta
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; contributionId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id, contributionId } = await params;

    const goal = await prisma.financialGoal.findFirst({
      where: { id, userId: session.user.id },
      select: { id: true, currentAmount: true },
    });

    if (!goal) {
      return NextResponse.json({ error: 'Meta não encontrada' }, { status: 404 });
    }

    const contribution = await prisma.financialGoalContribution.findFirst({
      where: {
        id: contributionId,
        goalId: id,
        userId: session.user.id,
      },
    });

    if (!contribution) {
      return NextResponse.json(
        { error: 'Movimentação não encontrada' },
        { status: 404 }
      );
    }

    // Reverter o impacto no saldo da meta ao remover a movimentação.
    // contribution: aumenta saldo; withdrawal: diminui saldo.
    const revertDelta =
      contribution.type === 'withdrawal'
        ? contribution.amount
        : -contribution.amount;

    if (goal.currentAmount + revertDelta < 0) {
      return NextResponse.json(
        { error: 'Não foi possível remover a movimentação (saldo inconsistente)' },
        { status: 400 }
      );
    }

    const currentAmountUpdate =
      revertDelta >= 0
        ? { increment: revertDelta }
        : { decrement: Math.abs(revertDelta) };

    await prisma.$transaction([
      prisma.financialGoalContribution.delete({
        where: { id: contribution.id },
      }),
      prisma.financialGoal.update({
        where: { id },
        data: { currentAmount: currentAmountUpdate },
      }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar contribuição da meta:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
