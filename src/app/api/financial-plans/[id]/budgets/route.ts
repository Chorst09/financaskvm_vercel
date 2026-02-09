import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const monthSchema = z
  .string()
  .regex(/^\d{4}-\d{2}$/, 'Formato inválido. Use YYYY-MM');

const upsertBudgetSchema = z.object({
  month: monthSchema,
  categoryId: z.string().min(1),
  plannedAmount: z.number().min(0),
  notes: z.string().max(500).optional(),
});

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month');
    if (!month) {
      return NextResponse.json({ error: 'Parâmetro month é obrigatório (YYYY-MM)' }, { status: 400 });
    }

    const validatedMonth = monthSchema.parse(month);

    const plan = await prisma.financialPlan.findFirst({
      where: { id: params.id, userId: session.user.id },
      select: { id: true },
    });
    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    const budgets = await prisma.financialPlanBudget.findMany({
      where: {
        planId: params.id,
        userId: session.user.id,
        month: validatedMonth,
      },
      include: {
        category: true,
      },
      orderBy: [{ category: { type: 'asc' } }, { category: { name: 'asc' } }],
    });

    return NextResponse.json(budgets);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao buscar orçamento do plano:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const plan = await prisma.financialPlan.findFirst({
      where: { id: params.id, userId: session.user.id },
      select: { id: true, familyId: true },
    });
    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    const body = await request.json();
    const validated = upsertBudgetSchema.parse(body);

    const category = await prisma.category.findFirst({
      where: { id: validated.categoryId, userId: session.user.id },
      select: { id: true },
    });
    if (!category) {
      return NextResponse.json({ error: 'Categoria não encontrada' }, { status: 404 });
    }

    const budget = await prisma.financialPlanBudget.upsert({
      where: {
        planId_month_categoryId: {
          planId: params.id,
          month: validated.month,
          categoryId: validated.categoryId,
        },
      },
      create: {
        userId: session.user.id,
        planId: params.id,
        month: validated.month,
        categoryId: validated.categoryId,
        plannedAmount: validated.plannedAmount,
        notes: validated.notes,
        familyId: plan.familyId,
      },
      update: {
        plannedAmount: validated.plannedAmount,
        notes: validated.notes,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(budget, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao salvar orçamento do plano:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

