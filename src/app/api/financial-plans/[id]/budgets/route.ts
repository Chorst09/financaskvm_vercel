import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { authOptions } from '@/lib/auth-d1';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';
import { getServerSession } from 'next-auth';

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
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month');
    if (!month) {
      return NextResponse.json({ error: 'Parâmetro month é obrigatório (YYYY-MM)' }, { status: 400 });
    }

    const validatedMonth = monthSchema.parse(month);

    const plan = await queryD1One(
      `SELECT id FROM financial_plans WHERE id = ? AND userId = ? LIMIT 1`,
      [id, session.user.id]
    );
    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    const budgets = await queryD1All(
      `SELECT
         b.id,
         b.userId,
         b.planId,
         b.month,
         b.categoryId,
         b.plannedAmount,
         b.notes,
         b.createdAt,
         b.updatedAt,
         b.familyId,
         c.id as category_id,
         c.userId as category_userId,
         c.name as category_name,
         c.type as category_type,
         c.color as category_color,
         c.icon as category_icon,
         c.createdAt as category_createdAt,
         c.updatedAt as category_updatedAt,
         c.familyId as category_familyId
       FROM financial_plan_budgets b
       LEFT JOIN categories c ON c.id = b.categoryId
       WHERE b.planId = ? AND b.userId = ? AND b.month = ?
       ORDER BY c.type ASC, c.name ASC`,
      [id, session.user.id, validatedMonth]
    );

    return NextResponse.json(
      budgets.map((budget: any) => ({
        id: budget.id,
        userId: budget.userId,
        planId: budget.planId,
        month: budget.month,
        categoryId: budget.categoryId,
        plannedAmount: Number(budget.plannedAmount || 0),
        notes: budget.notes,
        createdAt: budget.createdAt,
        updatedAt: budget.updatedAt,
        familyId: budget.familyId,
        category: budget.category_id
          ? {
              id: budget.category_id,
              userId: budget.category_userId,
              name: budget.category_name,
              type: budget.category_type,
              color: budget.category_color,
              icon: budget.category_icon,
              createdAt: budget.category_createdAt,
              updatedAt: budget.category_updatedAt,
              familyId: budget.category_familyId,
            }
          : null,
      }))
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao buscar orçamento do plano (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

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

    const plan = await queryD1One(
      `SELECT id, familyId
       FROM financial_plans
       WHERE id = ? AND userId = ?
       LIMIT 1`,
      [id, session.user.id]
    );

    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    const body = await request.json();
    const validated = upsertBudgetSchema.parse(body);

    const category = await queryD1One(
      `SELECT id
       FROM categories
       WHERE id = ? AND userId = ?
       LIMIT 1`,
      [validated.categoryId, session.user.id]
    );

    if (!category) {
      return NextResponse.json({ error: 'Categoria não encontrada' }, { status: 404 });
    }

    const existing = await queryD1One(
      `SELECT id
       FROM financial_plan_budgets
       WHERE planId = ? AND month = ? AND categoryId = ?
       LIMIT 1`,
      [id, validated.month, validated.categoryId]
    );

    const now = new Date().toISOString();
    let budgetId: string;

    if (existing?.id) {
      budgetId = existing.id;
      const updated = await executeD1(
        `UPDATE financial_plan_budgets
         SET plannedAmount = ?, notes = ?, updatedAt = ?
         WHERE id = ?`,
        [validated.plannedAmount, validated.notes || null, now, budgetId]
      );

      if (!updated.success) {
        throw new Error(updated.error || 'Erro ao atualizar orçamento');
      }
    } else {
      budgetId = crypto.randomUUID();
      const inserted = await executeD1(
        `INSERT INTO financial_plan_budgets (
           id, userId, planId, month, categoryId, plannedAmount, notes, familyId, createdAt, updatedAt
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          budgetId,
          session.user.id,
          id,
          validated.month,
          validated.categoryId,
          validated.plannedAmount,
          validated.notes || null,
          plan.familyId || null,
          now,
          now,
        ]
      );

      if (!inserted.success) {
        throw new Error(inserted.error || 'Erro ao criar orçamento');
      }
    }

    const budget = await queryD1One(
      `SELECT
         b.id,
         b.userId,
         b.planId,
         b.month,
         b.categoryId,
         b.plannedAmount,
         b.notes,
         b.createdAt,
         b.updatedAt,
         b.familyId,
         c.id as category_id,
         c.userId as category_userId,
         c.name as category_name,
         c.type as category_type,
         c.color as category_color,
         c.icon as category_icon,
         c.createdAt as category_createdAt,
         c.updatedAt as category_updatedAt,
         c.familyId as category_familyId
       FROM financial_plan_budgets b
       LEFT JOIN categories c ON c.id = b.categoryId
       WHERE b.id = ?
       LIMIT 1`,
      [budgetId]
    );

    return NextResponse.json(
      {
        id: budget.id,
        userId: budget.userId,
        planId: budget.planId,
        month: budget.month,
        categoryId: budget.categoryId,
        plannedAmount: Number(budget.plannedAmount || 0),
        notes: budget.notes,
        createdAt: budget.createdAt,
        updatedAt: budget.updatedAt,
        familyId: budget.familyId,
        category: budget.category_id
          ? {
              id: budget.category_id,
              userId: budget.category_userId,
              name: budget.category_name,
              type: budget.category_type,
              color: budget.category_color,
              icon: budget.category_icon,
              createdAt: budget.category_createdAt,
              updatedAt: budget.category_updatedAt,
              familyId: budget.category_familyId,
            }
          : null,
      },
      { status: existing?.id ? 200 : 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao salvar orçamento do plano (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
