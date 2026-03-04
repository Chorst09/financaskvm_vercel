import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth-d1';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';

const investmentSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  type: z.string().min(1, 'Tipo é obrigatório'),
  initialAmount: z.number().positive('Valor inicial deve ser positivo'),
  currentAmount: z.number().positive('Valor atual deve ser positivo'),
  purchaseDate: z.string().transform((str) => new Date(str)),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const investments = await queryD1All(
      `SELECT
         id,
         userId,
         name,
         type,
         initialAmount,
         currentAmount,
         purchaseDate,
         createdAt,
         updatedAt,
         familyId
       FROM investments
       WHERE userId = ?
       ORDER BY datetime(createdAt) DESC`,
      [session.user.id]
    );

    return NextResponse.json(
      investments.map((row: any) => ({
        ...row,
        initialAmount: Number(row.initialAmount || 0),
        currentAmount: Number(row.currentAmount || 0),
      }))
    );
  } catch (error) {
    console.error('Erro ao buscar investimentos (D1):', error);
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
    const validatedData = investmentSchema.parse(body);

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const inserted = await executeD1(
      `INSERT INTO investments (
         id, userId, name, type, initialAmount, currentAmount, purchaseDate, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        session.user.id,
        validatedData.name,
        validatedData.type,
        validatedData.initialAmount,
        validatedData.currentAmount,
        validatedData.purchaseDate.toISOString(),
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar investimento');
    }

    const investment = await queryD1One(
      `SELECT
         id,
         userId,
         name,
         type,
         initialAmount,
         currentAmount,
         purchaseDate,
         createdAt,
         updatedAt,
         familyId
       FROM investments
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    return NextResponse.json(
      {
        ...investment,
        initialAmount: Number(investment?.initialAmount || 0),
        currentAmount: Number(investment?.currentAmount || 0),
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao criar investimento (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
