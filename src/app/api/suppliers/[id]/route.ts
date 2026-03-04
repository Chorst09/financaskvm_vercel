import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const updateSupplierSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').optional(),
  contact: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  address: z.string().optional(),
  category: z.string().optional(),
  notes: z.string().optional(),
});

async function findSupplier(id: string, userId: string) {
  return queryD1One(
    `SELECT id, userId, name, contact, phone, email, address, category, notes,
            createdAt, updatedAt, familyId
     FROM suppliers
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
    const validatedData = updateSupplierSchema.parse(body);

    const existingSupplier = await findSupplier(id, user.id);

    if (!existingSupplier) {
      return NextResponse.json({ error: 'Fornecedor não encontrado' }, { status: 404 });
    }

    const sets: string[] = [];
    const values: any[] = [];

    for (const key of ['name', 'contact', 'phone', 'email', 'address', 'category', 'notes'] as const) {
      if (validatedData[key] !== undefined) {
        sets.push(`${key} = ?`);
        values.push(validatedData[key]);
      }
    }

    if (sets.length === 0) {
      return NextResponse.json(existingSupplier);
    }

    sets.push('updatedAt = ?');
    values.push(new Date().toISOString());

    const updated = await executeD1(
      `UPDATE suppliers
       SET ${sets.join(', ')}
       WHERE id = ? AND userId = ?`,
      [...values, id, user.id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar fornecedor');
    }

    const supplier = await findSupplier(id, user.id);
    return NextResponse.json(supplier);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Erro ao atualizar fornecedor (D1):', error);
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

    const existingSupplier = await findSupplier(id, user.id);

    if (!existingSupplier) {
      return NextResponse.json({ error: 'Fornecedor não encontrado' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM suppliers WHERE id = ? AND userId = ?`,
      [id, user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar fornecedor');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar fornecedor (D1):', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
