import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { endOfMonth, startOfMonth } from 'date-fns';

import { queryD1All, queryD1One, executeD1 } from '@/lib/d1-client';
import { MonthlyBudget } from '@/lib/types';
import { getSessionUser } from '@/lib/api-session';

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user?.id) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const userId = user.id;

  const { searchParams } = new URL(request.url);
  const year = Number.parseInt(searchParams.get('year') || '', 10);
  const month = Number.parseInt(searchParams.get('month') || '', 10);

  if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) {
    return NextResponse.json({ error: 'Ano e mês inválidos' }, { status: 400 });
  }

  try {
    const activePlan = await queryD1One(
      `SELECT id
       FROM financial_plans
       WHERE userId = ? AND status = 'active'
       ORDER BY datetime(updatedAt) DESC
       LIMIT 1`,
      [userId]
    );

    if (!activePlan) {
      return NextResponse.json([]);
    }

    const monthStr = `${year}-${String(month).padStart(2, '0')}`;
    const startDate = startOfMonth(new Date(year, month - 1)).toISOString();
    const endDate = endOfMonth(new Date(year, month - 1)).toISOString();

    const [budgetsForMonth, transactionsForMonth, allUserCategories] = await Promise.all([
      queryD1All(
        `SELECT
           b.id,
           b.planId,
           b.categoryId,
           b.month,
           b.plannedAmount,
           b.notes,
           c.id as category_id,
           c.name as category_name,
           c.type as category_type,
           c.color as category_color,
           c.icon as category_icon
         FROM financial_plan_budgets b
         JOIN categories c ON c.id = b.categoryId
         WHERE b.planId = ? AND b.month = ? AND c.type = 'expense'`,
        [activePlan.id, monthStr]
      ),
      queryD1All(
        `SELECT id, amount, categoryId
         FROM transactions
         WHERE userId = ?
           AND type = 'expense'
           AND categoryId IS NOT NULL
           AND datetime(date) >= datetime(?)
           AND datetime(date) <= datetime(?)`,
        [userId, startDate, endDate]
      ),
      queryD1All(
        `SELECT id, name, color, icon
         FROM categories
         WHERE userId = ? AND type = 'expense'`,
        [userId]
      ),
    ]);

    const actualsMap = new Map<string, number>();
    for (const t of transactionsForMonth) {
      if (!t.categoryId) continue;
      actualsMap.set(
        t.categoryId,
        (actualsMap.get(t.categoryId) || 0) + Number(t.amount || 0)
      );
    }

    const allBudgetsMap = new Map<string, MonthlyBudget>();
    for (const category of allUserCategories) {
      const budgetForCategory = budgetsForMonth.find((b: any) => b.categoryId === category.id);
      const plannedAmount = Number(budgetForCategory?.plannedAmount || 0);
      const actualAmount = Number(actualsMap.get(category.id) || 0);
      const remainingAmount = plannedAmount - actualAmount;
      const progress =
        plannedAmount > 0
          ? (actualAmount / plannedAmount) * 100
          : actualAmount > 0
            ? 101
            : 0;

      allBudgetsMap.set(category.id, {
        id: budgetForCategory?.id || category.id,
        planId: activePlan.id,
        categoryId: category.id,
        categoryName: category.name,
        categoryColor: category.color || undefined,
        categoryIcon: category.icon || undefined,
        month: monthStr,
        plannedAmount,
        actualAmount,
        remainingAmount,
        progress,
      });
    }

    const finalBudgets = Array.from(allBudgetsMap.values()).sort((a, b) => {
      if (a.plannedAmount > 0 && b.plannedAmount === 0) return -1;
      if (a.plannedAmount === 0 && b.plannedAmount > 0) return 1;
      return b.actualAmount - a.actualAmount;
    });

    return NextResponse.json(finalBudgets);
  } catch (error) {
    console.error('Erro ao buscar orçamentos (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

const budgetSchema = z.object({
  planId: z.string().min(1),
  categoryId: z.string().min(1),
  month: z.string().regex(/^\d{4}-\d{2}$/),
  plannedAmount: z.number().min(0),
});

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user?.id) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const userId = user.id;

  try {
    const body = await request.json();
    const data = budgetSchema.parse(body);

    const plan = await queryD1One(
      `SELECT id, familyId
       FROM financial_plans
       WHERE id = ? AND userId = ?
       LIMIT 1`,
      [data.planId, userId]
    );
    if (!plan) {
      return NextResponse.json({ error: 'Plano financeiro não encontrado' }, { status: 404 });
    }

    const category = await queryD1One(
      `SELECT id FROM categories WHERE id = ? AND userId = ? LIMIT 1`,
      [data.categoryId, userId]
    );
    if (!category) {
      return NextResponse.json({ error: 'Categoria não encontrada' }, { status: 404 });
    }

    const existing = await queryD1One(
      `SELECT id
       FROM financial_plan_budgets
       WHERE planId = ? AND month = ? AND categoryId = ?
       LIMIT 1`,
      [data.planId, data.month, data.categoryId]
    );

    const now = new Date().toISOString();
    let budgetId: string;

    if (existing?.id) {
      budgetId = existing.id;
      const updated = await executeD1(
        `UPDATE financial_plan_budgets
         SET plannedAmount = ?, updatedAt = ?
         WHERE id = ?`,
        [data.plannedAmount, now, budgetId]
      );

      if (!updated.success) {
        throw new Error(updated.error || 'Erro ao atualizar orçamento');
      }
    } else {
      budgetId = crypto.randomUUID();
      const created = await executeD1(
        `INSERT INTO financial_plan_budgets (
           id, userId, planId, categoryId, month, plannedAmount, familyId, createdAt, updatedAt
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          budgetId,
          userId,
          data.planId,
          data.categoryId,
          data.month,
          data.plannedAmount,
          plan.familyId || null,
          now,
          now,
        ]
      );

      if (!created.success) {
        throw new Error(created.error || 'Erro ao criar orçamento');
      }
    }

    const budget = await queryD1One(
      `SELECT id, userId, planId, categoryId, month, plannedAmount, notes, familyId, createdAt, updatedAt
       FROM financial_plan_budgets
       WHERE id = ?`,
      [budgetId]
    );

    return NextResponse.json(budget);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Erro ao salvar orçamento (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
