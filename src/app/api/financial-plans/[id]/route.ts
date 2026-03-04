import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { executeD1, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

const monthSchema = z.string().regex(/^\d{4}-\d{2}$/, 'Formato inválido. Use YYYY-MM');
const planStatusSchema = z.enum(['draft', 'active', 'archived']);

const updatePlanSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  startMonth: monthSchema.optional(),
  endMonth: monthSchema.optional().nullable(),
  monthlySavingsTarget: z.number().min(0).optional(),
  status: planStatusSchema.optional(),
});

async function findPlan(id: string, userId: string) {
  return queryD1One(
    `SELECT id, userId, name, startMonth, endMonth, monthlySavingsTarget, status,
            createdAt, updatedAt, familyId
     FROM financial_plans
     WHERE id = ? AND userId = ?
     LIMIT 1`,
    [id, userId]
  );
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const plan = await findPlan(id, user.id);

    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    return NextResponse.json(plan);
  } catch (error) {
    console.error('Erro ao buscar plano financeiro (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validated = updatePlanSchema.parse(body);

    const current = await findPlan(id, user.id);

    if (!current) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    const nextStart = validated.startMonth ?? current.startMonth;
    const nextEnd = validated.endMonth === undefined ? current.endMonth : validated.endMonth ?? null;

    if (nextEnd && nextEnd < nextStart) {
      return NextResponse.json(
        { error: 'endMonth deve ser maior ou igual a startMonth' },
        { status: 400 }
      );
    }

    const sets: string[] = [];
    const values: any[] = [];

    for (const key of ['name', 'startMonth', 'monthlySavingsTarget', 'status'] as const) {
      if (validated[key] !== undefined) {
        sets.push(`${key} = ?`);
        values.push(validated[key]);
      }
    }

    if (validated.endMonth !== undefined) {
      sets.push('endMonth = ?');
      values.push(validated.endMonth ?? null);
    }

    if (sets.length === 0) {
      return NextResponse.json(current);
    }

    sets.push('updatedAt = ?');
    values.push(new Date().toISOString());

    const updated = await executeD1(
      `UPDATE financial_plans
       SET ${sets.join(', ')}
       WHERE id = ? AND userId = ?`,
      [...values, id, user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar plano');
    }

    const plan = await findPlan(id, user.id);
    return NextResponse.json(plan);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Erro ao atualizar plano financeiro (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const plan = await findPlan(id, user.id);

    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM financial_plans WHERE id = ? AND userId = ?`,
      [id, user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar plano');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar plano financeiro (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
