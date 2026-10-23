import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';

const simulatedRouteSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  origin: z.string().min(1, 'Origem é obrigatória'),
  destination: z.string().min(1, 'Destino é obrigatório'),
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

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const routes = await queryD1All(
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
       WHERE userId = ?
       ORDER BY datetime(createdAt) DESC`,
      [session.user.id]
    );

    return NextResponse.json(routes.map(mapRoute));
  } catch (error) {
    console.error('Erro ao buscar rotas simuladas (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = simulatedRouteSchema.parse(body);

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const inserted = await executeD1(
      `INSERT INTO simulated_routes (
         id, userId, name, origin, destination, distance, estimatedTime,
         fuelCost, tollCost, totalCost, notes, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        session.user.id,
        validatedData.name,
        validatedData.origin,
        validatedData.destination,
        validatedData.distance ?? null,
        validatedData.estimatedTime ?? null,
        validatedData.fuelCost ?? null,
        validatedData.tollCost ?? null,
        validatedData.totalCost ?? null,
        validatedData.notes ?? null,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar rota simulada');
    }

    const route = await queryD1One(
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
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    return NextResponse.json(mapRoute(route), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao criar rota simulada (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
