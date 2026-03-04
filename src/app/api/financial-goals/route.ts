import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { executeD1, queryD1All } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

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

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const goals = await queryD1All(
      `SELECT id, userId, name, description, targetAmount, currentAmount, startDate, deadline,
              category, priority, status, createdAt, updatedAt, familyId
       FROM financial_goals
       WHERE userId = ?
       ORDER BY datetime(deadline) ASC`,
      [user.id]
    );

    return NextResponse.json(goals);
  } catch (error) {
    console.error('Erro ao buscar metas financeiras (D1):', error);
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
    const validatedData = financialGoalCreateSchema.parse(body);

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const inserted = await executeD1(
      `INSERT INTO financial_goals (
         id, userId, name, description, targetAmount, currentAmount,
         startDate, deadline, category, priority, status, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        validatedData.name,
        validatedData.description || null,
        validatedData.targetAmount,
        validatedData.currentAmount ?? 0,
        new Date(validatedData.startDate).toISOString(),
        new Date(validatedData.deadline).toISOString(),
        validatedData.category || null,
        validatedData.priority ?? 3,
        validatedData.status ?? 'active',
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar meta financeira');
    }

    return NextResponse.json(
      {
        id,
        userId: user.id,
        name: validatedData.name,
        description: validatedData.description || null,
        targetAmount: validatedData.targetAmount,
        currentAmount: validatedData.currentAmount ?? 0,
        startDate: new Date(validatedData.startDate).toISOString(),
        deadline: new Date(validatedData.deadline).toISOString(),
        category: validatedData.category || null,
        priority: validatedData.priority ?? 3,
        status: validatedData.status ?? 'active',
        createdAt: now,
        updatedAt: now,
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
    console.error('Erro ao criar meta financeira (D1):', error);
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
