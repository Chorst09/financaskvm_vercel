import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { executeD1, queryD1All } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

const monthSchema = z.string().regex(/^\d{4}-\d{2}$/, 'Formato inválido. Use YYYY-MM');
const planStatusSchema = z.enum(['draft', 'active', 'archived']);

const createPlanSchema = z.object({
  name: z.string().min(2).max(120),
  startMonth: monthSchema,
  endMonth: monthSchema.optional(),
  monthlySavingsTarget: z.number().min(0).optional().default(0),
  status: planStatusSchema.optional().default('active'),
});

export async function GET(_request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const plans = await queryD1All(
      `SELECT id, userId, name, startMonth, endMonth, monthlySavingsTarget, status,
              createdAt, updatedAt, familyId
       FROM financial_plans
       WHERE userId = ?
       ORDER BY datetime(updatedAt) DESC`,
      [user.id]
    );

    return NextResponse.json(plans);
  } catch (error) {
    console.error('Erro ao buscar planos financeiros (D1):', error);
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

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validated = createPlanSchema.parse(body);

    if (validated.endMonth && validated.endMonth < validated.startMonth) {
      return NextResponse.json(
        { error: 'endMonth deve ser maior ou igual a startMonth' },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const now = new Date();

    const inserted = await executeD1(
      `INSERT INTO financial_plans (
         id, userId, name, startMonth, endMonth, monthlySavingsTarget, status, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        validated.name,
        validated.startMonth,
        validated.endMonth || null,
        validated.monthlySavingsTarget,
        validated.status,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar plano financeiro');
    }

    return NextResponse.json(
      {
        id,
        userId: user.id,
        ...validated,
        endMonth: validated.endMonth || null,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Erro ao criar plano financeiro (D1):', error);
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
