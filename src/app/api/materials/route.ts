import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1All } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const materialSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  category: z.string().optional(),
  unit: z.string().optional(),
  unitPrice: z.number().positive('Preço unitário deve ser positivo').optional(),
  supplier: z.string().optional(),
  description: z.string().optional(),
});

export async function GET() {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const materials = await queryD1All(
      `SELECT id, userId, name, category, unit, unitPrice, supplier, description,
              createdAt, updatedAt, familyId
       FROM materials
       WHERE userId = ?
       ORDER BY datetime(createdAt) DESC`,
      [user.id]
    );

    return NextResponse.json(materials);
  } catch (error) {
    console.error('Erro ao buscar materiais (D1):', error);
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
    const validatedData = materialSchema.parse(body);

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const inserted = await executeD1(
      `INSERT INTO materials (
         id, userId, name, category, unit, unitPrice, supplier, description, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        validatedData.name,
        validatedData.category || null,
        validatedData.unit || null,
        validatedData.unitPrice ?? null,
        validatedData.supplier || null,
        validatedData.description || null,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar material');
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

    console.error('Erro ao criar material (D1):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
