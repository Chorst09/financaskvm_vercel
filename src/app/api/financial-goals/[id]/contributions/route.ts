import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const contributionSchema = z.object({
  date: z.string().datetime(),
  description: z.string().min(2).max(100),
  amount: z.number().positive(),
  type: z.enum(['contribution', 'withdrawal']),
});

// GET - Listar contribuições/retiradas de uma meta
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const goal = await prisma.financialGoal.findFirst({
      where: { id, userId: session.user.id },
      select: { id: true },
    });

    if (!goal) {
      return NextResponse.json({ error: 'Meta não encontrada' }, { status: 404 });
    }

    const contributions = await prisma.financialGoalContribution.findMany({
      where: { goalId: id, userId: session.user.id },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(contributions);
  } catch (error) {
    console.error('Erro ao buscar contribuições da meta:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// POST - Adicionar contribuição/retirada a uma meta
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const body = await request.json();
    const validatedData = contributionSchema.parse(body);

    const goal = await prisma.financialGoal.findFirst({
      where: { id, userId: session.user.id },
      select: { id: true, currentAmount: true, familyId: true },
    });

    if (!goal) {
      return NextResponse.json({ error: 'Meta não encontrada' }, { status: 404 });
    }

    const delta =
      validatedData.type === 'withdrawal'
        ? -validatedData.amount
        : validatedData.amount;

    if (goal.currentAmount + delta < 0) {
      return NextResponse.json(
        { error: 'Saldo insuficiente na meta para realizar a retirada' },
        { status: 400 }
      );
    }

    const currentAmountUpdate =
      validatedData.type === 'withdrawal'
        ? { decrement: validatedData.amount }
        : { increment: validatedData.amount };

    const [contribution, updatedGoal] = await prisma.$transaction([
      prisma.financialGoalContribution.create({
        data: {
          userId: session.user.id,
          goalId: id,
          familyId: goal.familyId,
          date: new Date(validatedData.date),
          type: validatedData.type,
          amount: validatedData.amount,
          description: validatedData.description,
        },
      }),
      prisma.financialGoal.update({
        where: { id },
        data: { currentAmount: currentAmountUpdate },
      }),
    ]);

    return NextResponse.json({ contribution, goal: updatedGoal }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Erro ao criar contribuição da meta:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
