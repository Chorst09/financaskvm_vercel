import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1All } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const renovationSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  budget: z.number().positive(),
  spent: z.number().min(0).optional().default(0),
  status: z.enum(['planning', 'in_progress', 'completed']).optional().default('planning'),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const filters: string[] = [];
    const params: any[] = [user.id];

    if (status) {
      filters.push('AND status = ?');
      params.push(status);
    }

    const renovations = await queryD1All(
      `SELECT id, userId, name, description, budget, spent, status, startDate, endDate,
              createdAt, updatedAt, familyId
       FROM renovations
       WHERE userId = ? ${filters.join(' ')}
       ORDER BY datetime(createdAt) DESC`,
      params
    );

    return NextResponse.json(renovations);
  } catch (error) {
    console.error('Erro ao buscar reformas (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = renovationSchema.parse(body);

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const inserted = await executeD1(
      `INSERT INTO renovations (
         id, userId, name, description, budget, spent, status, startDate, endDate, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        validatedData.name,
        validatedData.description || null,
        validatedData.budget,
        validatedData.spent,
        validatedData.status,
        validatedData.startDate ? new Date(validatedData.startDate).toISOString() : null,
        validatedData.endDate ? new Date(validatedData.endDate).toISOString() : null,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar reforma');
    }

    return NextResponse.json(
      {
        id,
        userId: user.id,
        ...validatedData,
        startDate: validatedData.startDate ? new Date(validatedData.startDate).toISOString() : null,
        endDate: validatedData.endDate ? new Date(validatedData.endDate).toISOString() : null,
        createdAt: now,
        updatedAt: now,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao criar reforma (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
