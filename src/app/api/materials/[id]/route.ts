import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const updateMaterialSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').optional(),
  category: z.string().optional(),
  unit: z.string().optional(),
  unitPrice: z.number().positive('Preço unitário deve ser positivo').optional(),
  supplier: z.string().optional(),
  description: z.string().optional(),
});

async function findMaterial(id: string, userId: string) {
  return queryD1One(
    `SELECT id, userId, name, category, unit, unitPrice, supplier, description,
            createdAt, updatedAt, familyId
     FROM materials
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
    const validatedData = updateMaterialSchema.parse(body);

    const existingMaterial = await findMaterial(id, user.id);

    if (!existingMaterial) {
      return NextResponse.json({ error: 'Material não encontrado' }, { status: 404 });
    }

    const sets: string[] = [];
    const values: any[] = [];

    for (const key of ['name', 'category', 'unit', 'unitPrice', 'supplier', 'description'] as const) {
      if (validatedData[key] !== undefined) {
        sets.push(`${key} = ?`);
        values.push(validatedData[key]);
      }
    }

    if (sets.length === 0) {
      return NextResponse.json(existingMaterial);
    }

    sets.push('updatedAt = ?');
    values.push(new Date().toISOString());

    const updated = await executeD1(
      `UPDATE materials
       SET ${sets.join(', ')}
       WHERE id = ? AND userId = ?`,
      [...values, id, user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar material');
    }

    const material = await findMaterial(id, user.id);
    return NextResponse.json(material);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao atualizar material (D1):', error);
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

    const existingMaterial = await findMaterial(id, user.id);

    if (!existingMaterial) {
      return NextResponse.json({ error: 'Material não encontrado' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM materials WHERE id = ? AND userId = ?`,
      [id, user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar material');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar material (D1):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
