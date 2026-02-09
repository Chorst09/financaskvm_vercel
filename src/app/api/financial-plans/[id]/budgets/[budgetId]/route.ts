import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string; budgetId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const existing = await prisma.financialPlanBudget.findFirst({
      where: {
        id: params.budgetId,
        planId: params.id,
        userId: session.user.id,
      },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Item de orçamento não encontrado' }, { status: 404 });
    }

    await prisma.financialPlanBudget.delete({ where: { id: params.budgetId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar item de orçamento:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

