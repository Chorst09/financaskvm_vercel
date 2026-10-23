import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';
import { queryD1One, executeD1 } from '@/lib/d1-client';
import { z } from 'zod';

const categoryUpdateSchema = z.object({
  name: z.string().min(1, 'Nome e obrigatorio').optional(),
  type: z.enum(['income', 'expense']).optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor invalida').optional(),
  icon: z.string().min(1, 'Icone e obrigatorio').optional(),
});

async function getSessionUserId() {
  const session = await getServerSession(authOptions);
  return session?.user?.id || null;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const category = await queryD1One(
      `SELECT id, userId, name, type, color, icon, createdAt, updatedAt, familyId
       FROM categories
       WHERE id = ? AND userId = ?`,
      [id, userId]
    );

    if (!category) {
      return NextResponse.json({ error: 'Categoria nao encontrada' }, { status: 404 });
    }

    return NextResponse.json(category);
  } catch (error) {
    console.error('Erro ao buscar categoria (D1):', error);
    return NextResponse.json({ error: 'Erro ao buscar categoria' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = categoryUpdateSchema.parse(body);

    const existingCategory = await queryD1One(
      `SELECT id, name
       FROM categories
       WHERE id = ? AND userId = ?`,
      [id, userId]
    );

    if (!existingCategory) {
      return NextResponse.json({ error: 'Categoria nao encontrada' }, { status: 404 });
    }

    if (validatedData.name && validatedData.name !== existingCategory.name) {
      const duplicateCategory = await queryD1One(
        `SELECT id
         FROM categories
         WHERE userId = ? AND name = ? AND id != ?`,
        [userId, validatedData.name, id]
      );

      if (duplicateCategory) {
        return NextResponse.json({ error: 'Ja existe uma categoria com este nome' }, { status: 400 });
      }
    }

    const fields: string[] = [];
    const values: any[] = [];

    if (validatedData.name !== undefined) {
      fields.push('name = ?');
      values.push(validatedData.name);
    }
    if (validatedData.type !== undefined) {
      fields.push('type = ?');
      values.push(validatedData.type);
    }
    if (validatedData.color !== undefined) {
      fields.push('color = ?');
      values.push(validatedData.color);
    }
    if (validatedData.icon !== undefined) {
      fields.push('icon = ?');
      values.push(validatedData.icon);
    }

    if (fields.length === 0) {
      return NextResponse.json({ error: 'Nenhum campo para atualizar' }, { status: 400 });
    }

    fields.push('updatedAt = ?');
    values.push(new Date().toISOString());
    values.push(id, userId);

    await executeD1(
      `UPDATE categories
       SET ${fields.join(', ')}
       WHERE id = ? AND userId = ?`,
      values
    );

    const updatedCategory = await queryD1One(
      `SELECT id, userId, name, type, color, icon, createdAt, updatedAt, familyId
       FROM categories
       WHERE id = ? AND userId = ?`,
      [id, userId]
    );

    return NextResponse.json(updatedCategory);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados invalidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao atualizar categoria (D1):', error);
    return NextResponse.json({ error: 'Erro ao atualizar categoria' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const existingCategory = await queryD1One(
      `SELECT id
       FROM categories
       WHERE id = ? AND userId = ?`,
      [id, userId]
    );

    if (!existingCategory) {
      return NextResponse.json({ error: 'Categoria nao encontrada' }, { status: 404 });
    }

    const transactionsCount = await queryD1One(
      `SELECT COUNT(*) as count
       FROM transactions
       WHERE categoryId = ?`,
      [id]
    );

    const count = Number(transactionsCount?.count || 0);
    if (count > 0) {
      return NextResponse.json(
        { error: `Nao e possivel excluir esta categoria pois ela esta sendo usada em ${count} transacao(oes)` },
        { status: 400 }
      );
    }

    await executeD1(
      `DELETE FROM categories
       WHERE id = ? AND userId = ?`,
      [id, userId]
    );

    return NextResponse.json({ success: true, message: 'Categoria excluida com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir categoria (D1):', error);
    return NextResponse.json({ error: 'Erro ao excluir categoria' }, { status: 500 });
  }
}
