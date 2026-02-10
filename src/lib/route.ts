import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { startOfMonth, endOfMonth } from 'date-fns';
import { MonthlyBudget } from '@/lib/types';

// GET /api/planning/budgets?year=2024&month=7
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const userId = session.user.id;

  const { searchParams } = new URL(request.url);
  const year = parseInt(searchParams.get('year') || '', 10);
  const month = parseInt(searchParams.get('month') || '', 10);

  if (isNaN(year) || isNaN(month) || month < 1 || month > 12) {
    return NextResponse.json({ error: 'Ano e mês inválidos' }, { status: 400 });
  }

  try {
    const activePlan = await prisma.financialPlan.findFirst({
      where: { userId, status: 'active' },
    });

    if (!activePlan) {
      return NextResponse.json([]);
    }

    const monthStr = `${year}-${String(month).padStart(2, '0')}`;
    const startDate = startOfMonth(new Date(year, month - 1));
    const endDate = endOfMonth(new Date(year, month - 1));

    const [budgetsForMonth, transactionsForMonth, allUserCategories] = await Promise.all([
      prisma.financialPlanBudget.findMany({
        where: { planId: activePlan.id, month: monthStr, category: { type: 'expense' } },
        include: { category: true },
      }),
      prisma.transaction.findMany({
        where: { userId, type: 'expense', date: { gte: startDate, lte: endDate }, categoryId: { not: null } },
      }),
      prisma.category.findMany({ where: { userId, type: 'expense' } })
    ]);

    const actualsMap = new Map<string, number>();
    for (const t of transactionsForMonth) {
      if (t.categoryId) {
        const currentAmount = actualsMap.get(t.categoryId) || 0;
        actualsMap.set(t.categoryId, currentAmount + t.amount);
      }
    }

    const allBudgetsMap = new Map<string, MonthlyBudget>();
    allUserCategories.forEach(category => {
      const plannedAmount = budgetsForMonth.find(b => b.categoryId === category.id)?.plannedAmount || 0;
      const actualAmount = actualsMap.get(category.id) || 0;
      const remainingAmount = plannedAmount - actualAmount;
      const progress = plannedAmount > 0 ? (actualAmount / plannedAmount) * 100 : (actualAmount > 0 ? 101 : 0);

      allBudgetsMap.set(category.id, {
        id: budgetsForMonth.find(b => b.categoryId === category.id)?.id || category.id,
        planId: activePlan.id,
        categoryId: category.id,
        categoryName: category.name,
        categoryColor: category.color,
        categoryIcon: category.icon,
        month: monthStr,
        plannedAmount,
        actualAmount,
        remainingAmount,
        progress,
      });
    });

    const finalBudgets = Array.from(allBudgetsMap.values()).sort((a, b) => {
      if (a.plannedAmount > 0 && b.plannedAmount === 0) return -1;
      if (a.plannedAmount === 0 && b.plannedAmount > 0) return 1;
      return b.actualAmount - a.actualAmount;
    });

    return NextResponse.json(finalBudgets);
  } catch (error) {
    console.error('Erro ao buscar orçamentos:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

const budgetSchema = z.object({
  planId: z.string(),
  categoryId: z.string(),
  month: z.string().regex(/^\d{4}-\d{2}$/),
  plannedAmount: z.number().min(0),
});

export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }
    const userId = session.user.id;

    try {
        const body = await request.json();
        const data = budgetSchema.parse(body);

        const plan = await prisma.financialPlan.findFirst({ where: { id: data.planId, userId } });
        if (!plan) {
            return NextResponse.json({ error: 'Plano financeiro não encontrado' }, { status: 404 });
        }

        const budget = await prisma.financialPlanBudget.upsert({
            where: { planId_month_categoryId: { planId: data.planId, month: data.month, categoryId: data.categoryId } },
            update: { plannedAmount: data.plannedAmount },
            create: { ...data, userId },
        });

        return NextResponse.json(budget);
    } catch (error) {
        if (error instanceof z.ZodError) return NextResponse.json({ error: error.errors }, { status: 400 });
        console.error('Erro ao salvar orçamento:', error);
        return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
    }
}