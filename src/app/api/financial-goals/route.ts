import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const financialGoalStatusSchema = z.enum(['active', 'paused', 'achieved', 'cancelled']);

const financialGoalCreateSchema = z
  .object({
    name: z.string().min(1, 'Nome é obrigatório'),
    description: z.string().max(500).optional(),
    targetAmount: z.number().positive('Valor alvo deve ser positivo'),
    currentAmount: z.number().min(0).optional(),
    startDate: z.string().datetime(),
    deadline: z.string().datetime(),
    category: z.string().optional(),
    priority: z.number().int().min(1).max(5).optional(),
    status: financialGoalStatusSchema.optional(),
  })
  .superRefine((data, ctx) => {
    const start = new Date(data.startDate);
    const end = new Date(data.deadline);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && start > end) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['deadline'],
        message: 'A data limite deve ser igual ou posterior à data inicial',
      });
    }
  });

// GET - Listar metas financeiras do usuário
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const goals = await prisma.financialGoal.findMany({
      where: { userId: session.user.id },
      orderBy: { deadline: 'asc' },
    });

    return NextResponse.json(goals);
  } catch (error) {
    console.error('Erro ao buscar metas financeiras:', error);
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details:
          process.env.NODE_ENV !== 'production'
            ? error instanceof Error
              ? error.message
              : String(error)
            : undefined,
      },
      { status: 500 }
    );
  }
}

// POST - Criar nova meta financeira
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = financialGoalCreateSchema.parse(body);

    const goal = await prisma.financialGoal.create({
      data: {
        userId: session.user.id,
        name: validatedData.name,
        description: validatedData.description,
        targetAmount: validatedData.targetAmount,
        currentAmount: validatedData.currentAmount ?? 0,
        startDate: new Date(validatedData.startDate),
        deadline: new Date(validatedData.deadline),
        category: validatedData.category,
        priority: validatedData.priority ?? 3,
        status: validatedData.status ?? 'active',
      },
    });

    return NextResponse.json(goal, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Erro ao criar meta financeira:', error);
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details:
          process.env.NODE_ENV !== 'production'
            ? error instanceof Error
              ? error.message
              : String(error)
            : undefined,
      },
      { status: 500 }
    );
  }
}
