import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const updateTravelEventSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').optional(),
  destination: z.string().min(1, 'Destino é obrigatório').optional(),
  budget: z.number().positive('Orçamento deve ser positivo').optional(),
  spent: z.number().min(0, 'Gasto não pode ser negativo').optional(),
  startDate: z.string().transform((str) => new Date(str).toISOString()).optional(),
  endDate: z.string().transform((str) => new Date(str).toISOString()).optional(),
});

async function findTravel(id: string, userId: string) {
  return queryD1One(
    `SELECT id, userId, name, destination, budget, spent, startDate, endDate,
            createdAt, updatedAt, familyId
     FROM travels
     WHERE id = ? AND userId = ?
     LIMIT 1`,
    [id, userId]
  );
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
    const validatedData = updateTravelEventSchema.parse(body);

    const existingTravel = await findTravel(id, user.id);

    if (!existingTravel) {
      return NextResponse.json(
        { error: 'Evento de viagem não encontrado' },
        { status: 404 }
      );
    }

    const sets: string[] = [];
    const values: any[] = [];

    for (const key of ['name', 'destination', 'budget', 'spent', 'startDate', 'endDate'] as const) {
      if (validatedData[key] !== undefined) {
        sets.push(`${key} = ?`);
        values.push(validatedData[key]);
      }
    }

    if (sets.length === 0) {
      return NextResponse.json(existingTravel);
    }

    sets.push('updatedAt = ?');
    values.push(new Date().toISOString());

    const updated = await executeD1(
      `UPDATE travels
       SET ${sets.join(', ')}
       WHERE id = ? AND userId = ?`,
      [...values, id, user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar viagem');
    }

    const travel = await findTravel(id, user.id);
    return NextResponse.json(travel);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao atualizar evento de viagem (D1):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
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

    const existingTravel = await findTravel(id, user.id);

    if (!existingTravel) {
      return NextResponse.json(
        { error: 'Evento de viagem não encontrado' },
        { status: 404 }
      );
    }

    const deleted = await executeD1(
      `DELETE FROM travels WHERE id = ? AND userId = ?`,
      [id, user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar viagem');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar evento de viagem (D1):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
