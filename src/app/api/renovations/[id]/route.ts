import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const renovationUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  budget: z.number().positive().optional(),
  spent: z.number().min(0).optional(),
  status: z.enum(['planning', 'in_progress', 'completed']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

async function findRenovation(id: string, userId: string) {
  return queryD1One(
    `SELECT id, userId, name, description, budget, spent, status, startDate, endDate,
            createdAt, updatedAt, familyId
     FROM renovations
     WHERE id = ? AND userId = ?
     LIMIT 1`,
    [id, userId]
  );
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const renovation = await findRenovation(id, user.id);

    if (!renovation) {
      return NextResponse.json({ error: 'Reforma não encontrada' }, { status: 404 });
    }

    return NextResponse.json(renovation);
  } catch (error) {
    console.error('Erro ao buscar reforma (D1):', error);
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
    const validatedData = renovationUpdateSchema.parse(body);

    const existingRenovation = await findRenovation(id, user.id);

    if (!existingRenovation) {
      return NextResponse.json({ error: 'Reforma não encontrada' }, { status: 404 });
    }

    const sets: string[] = [];
    const values: any[] = [];

    for (const key of ['name', 'description', 'budget', 'spent', 'status'] as const) {
      if (validatedData[key] !== undefined) {
        sets.push(`${key} = ?`);
        values.push(validatedData[key]);
      }
    }

    if (validatedData.startDate !== undefined) {
      sets.push('startDate = ?');
      values.push(validatedData.startDate ? new Date(validatedData.startDate).toISOString() : null);
    }

    if (validatedData.endDate !== undefined) {
      sets.push('endDate = ?');
      values.push(validatedData.endDate ? new Date(validatedData.endDate).toISOString() : null);
    }

    if (sets.length === 0) {
      return NextResponse.json(existingRenovation);
    }

    sets.push('updatedAt = ?');
    values.push(new Date().toISOString());

    const updated = await executeD1(
      `UPDATE renovations
       SET ${sets.join(', ')}
       WHERE id = ? AND userId = ?`,
      [...values, id, user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar reforma');
    }

    const renovation = await findRenovation(id, user.id);
    return NextResponse.json(renovation);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao atualizar reforma (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const existingRenovation = await findRenovation(id, user.id);

    if (!existingRenovation) {
      return NextResponse.json({ error: 'Reforma não encontrada' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM renovations WHERE id = ? AND userId = ?`,
      [id, user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar reforma');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar reforma (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
