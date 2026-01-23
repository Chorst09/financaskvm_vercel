import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const financialGoalSchema = z.object({
  name: z.string().min(1),
  targetAmount: z.number().positive(),
  currentAmount: z.number().min(0).optional().default(0),
  startDate: z.string(),
  deadline: z.string(),
  category: z.string().optional(),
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

    const financialGoal = await prisma.financialGoal.create({
      data: {
        ...validatedData,
        userId: session.user.id,
        startDate: new Date(validatedData.startDate),
        deadline: new Date(validatedData.deadline),
      },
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