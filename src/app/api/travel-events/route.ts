import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1All } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const travelEventSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  destination: z.string().min(1, 'Destino é obrigatório'),
  budget: z.number().positive('Orçamento deve ser positivo'),
  spent: z.number().min(0, 'Gasto não pode ser negativo').optional().default(0),
  startDate: z.string().transform((str) => new Date(str).toISOString()),
  endDate: z.string().transform((str) => new Date(str).toISOString()),
});

export async function GET() {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const travels = await queryD1All(
      `SELECT id, userId, name, destination, budget, spent, startDate, endDate,
              createdAt, updatedAt, familyId
       FROM travels
       WHERE userId = ?
       ORDER BY datetime(createdAt) DESC`,
      [user.id]
    );

    return NextResponse.json(travels);
  } catch (error) {
    console.error('Erro ao buscar eventos de viagem (D1):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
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
    const validatedData = travelEventSchema.parse(body);

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const inserted = await executeD1(
      `INSERT INTO travels (
         id, userId, name, destination, budget, spent, startDate, endDate, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        validatedData.name,
        validatedData.destination,
        validatedData.budget,
        validatedData.spent,
        validatedData.startDate,
        validatedData.endDate,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar viagem');
    }

    return NextResponse.json(
      {
        id,
        userId: user.id,
        ...validatedData,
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

    console.error('Erro ao criar evento de viagem (D1):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
