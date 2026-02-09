import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const financialGoalStatusSchema = z.enum(['active', 'paused', 'achieved', 'cancelled']);

const financialGoalSchema = z.object({
  name: z.string().min(1),
  description: z.string().max(500).optional(),
  targetAmount: z.number().positive(),
  currentAmount: z.number().min(0).optional().default(0),
  startDate: z.string().datetime(),
  deadline: z.string().datetime(),
  category: z.string().optional(),
  priority: z.number().int().min(1).max(5).optional().default(3),
  status: financialGoalStatusSchema.optional().default('active'),
});

// GET - Listar metas financeiras
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const financialGoals = await prisma.financialGoal.findMany({
      where: { userId: session.user.id },
      orderBy: { deadline: 'asc' },
    });

    return NextResponse.json(financialGoals);
  } catch (error) {
    console.error('Erro ao buscar metas financeiras:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

// POST - Criar meta financeira
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = financialGoalSchema.parse(body);

    const financialGoal = await prisma.$transaction(async (tx) => {
      const goal = await tx.financialGoal.create({
        data: {
          userId: session.user.id,
          name: validatedData.name,
          description: validatedData.description,
          targetAmount: validatedData.targetAmount,
          currentAmount: validatedData.currentAmount,
          startDate: new Date(validatedData.startDate),
          deadline: new Date(validatedData.deadline),
          category: validatedData.category,
          priority: validatedData.priority,
          status: validatedData.status,
        },
      });

      // Se o usuário informou "valor já guardado", criar uma entrada no histórico.
      if (validatedData.currentAmount > 0) {
        await tx.financialGoalContribution.create({
          data: {
            userId: session.user.id,
            goalId: goal.id,
            familyId: goal.familyId,
            date: new Date(validatedData.startDate),
            type: 'contribution',
            amount: validatedData.currentAmount,
            description: 'Saldo inicial',
          },
        });
      }

      return goal;
    });

    return NextResponse.json(financialGoal, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar meta financeira:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
