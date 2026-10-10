import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/api-session';

const monthSchema = z.string().regex(/^\d{4}-\d{2}$/, 'Formato inválido. Use YYYY-MM');

const upsertBudgetSchema = z.object({
  month: monthSchema,
  categoryId: z.string().min(1),
  plannedAmount: z.number().min(0),
  notes: z.string().max(500).optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month');

    const plan = await prisma.financialPlan.findFirst({ where: { id, userId: user.id } });
    if (!plan) return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });

    const budgets = await prisma.financialPlanBudget.findMany({
      where: {
        planId: id,
        userId: user.id,
        ...(month ? { month } : {}),
      },
      include: { category: true },
      orderBy: [{ month: 'asc' }],
    });

    return NextResponse.json(budgets);
  } catch (error) {
    console.error('Erro ao buscar orçamentos do plano:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { id } = await params;
    const plan = await prisma.financialPlan.findFirst({ where: { id, userId: user.id } });
    if (!plan) return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });

    const body = await request.json();
    const validated = upsertBudgetSchema.parse(body);

    const category = await prisma.category.findFirst({
      where: { id: validated.categoryId, userId: user.id },
    });
    if (!category) return NextResponse.json({ error: 'Categoria não encontrada' }, { status: 404 });

    const existing = await prisma.financialPlanBudget.findFirst({
      where: { planId: id, month: validated.month, categoryId: validated.categoryId },
    });

    let budget;
    if (existing) {
      budget = await prisma.financialPlanBudget.update({
        where: { id: existing.id },
        data: { plannedAmount: validated.plannedAmount, notes: validated.notes ?? null },
        include: { category: true },
      });
      return NextResponse.json(budget, { status: 200 });
    } else {
      budget = await prisma.financialPlanBudget.create({
        data: {
          userId: user.id,
          planId: id,
          month: validated.month,
          categoryId: validated.categoryId,
          plannedAmount: validated.plannedAmount,
          notes: validated.notes ?? null,
          familyId: plan.familyId ?? null,
        },
        include: { category: true },
      });
      return NextResponse.json(budget, { status: 201 });
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao salvar orçamento do plano:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
