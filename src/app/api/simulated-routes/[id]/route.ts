import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1One } from '@/lib/d1-client';

const updateSimulatedRouteSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').optional(),
  origin: z.string().min(1, 'Origem é obrigatória').optional(),
  destination: z.string().min(1, 'Destino é obrigatório').optional(),
  distance: z.number().positive('Distância deve ser positiva').optional(),
  estimatedTime: z.number().positive('Tempo estimado deve ser positivo').optional(),
  fuelCost: z.number().min(0, 'Custo de combustível não pode ser negativo').optional(),
  tollCost: z.number().min(0, 'Custo de pedágio não pode ser negativo').optional(),
  totalCost: z.number().min(0, 'Custo total não pode ser negativo').optional(),
  notes: z.string().optional(),
});

function mapRoute(row: any) {
  return {
    ...row,
    distance: row.distance === null || row.distance === undefined ? null : Number(row.distance),
    estimatedTime:
      row.estimatedTime === null || row.estimatedTime === undefined ? null : Number(row.estimatedTime),
    fuelCost: row.fuelCost === null || row.fuelCost === undefined ? null : Number(row.fuelCost),
    tollCost: row.tollCost === null || row.tollCost === undefined ? null : Number(row.tollCost),
    totalCost: row.totalCost === null || row.totalCost === undefined ? null : Number(row.totalCost),
  };
}

async function getOwnedRoute(id: string, userId: string) {
  return queryD1One(
    `SELECT
       id,
       userId,
       name,
       origin,
       destination,
       distance,
       estimatedTime,
       fuelCost,
       tollCost,
       totalCost,
       notes,
       createdAt,
       updatedAt,
       familyId
     FROM simulated_routes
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
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = updateSimulatedRouteSchema.parse(body);

    const existingRoute = await getOwnedRoute(id, session.user.id);
    if (!existingRoute) {
      return NextResponse.json({ error: 'Rota simulada não encontrada' }, { status: 404 });
    }

    const fields: string[] = [];
    const values: any[] = [];

    for (const [key, value] of Object.entries(validatedData)) {
      if (value === undefined) continue;
      fields.push(`${key} = ?`);
      values.push(value);
    }

    if (fields.length === 0) {
      return NextResponse.json({ error: 'Nenhum campo para atualizar' }, { status: 400 });
    }

    fields.push('updatedAt = ?');
    values.push(new Date().toISOString());
    values.push(id);
    values.push(session.user.id);

    const updated = await executeD1(
      `UPDATE simulated_routes
       SET ${fields.join(', ')}
       WHERE id = ? AND userId = ?`,
      values
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar rota simulada');
    }

    const updatedRoute = await getOwnedRoute(id, session.user.id);

    return NextResponse.json(mapRoute(updatedRoute));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao atualizar rota simulada (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const existingRoute = await getOwnedRoute(id, session.user.id);
    if (!existingRoute) {
      return NextResponse.json({ error: 'Rota simulada não encontrada' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM simulated_routes WHERE id = ? AND userId = ?`,
      [id, session.user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar rota simulada');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar rota simulada (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
