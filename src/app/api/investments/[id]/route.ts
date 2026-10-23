import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1One } from '@/lib/d1-client';

const updateInvestmentSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').optional(),
  type: z.string().min(1, 'Tipo é obrigatório').optional(),
  initialAmount: z.number().positive('Valor inicial deve ser positivo').optional(),
  currentAmount: z.number().positive('Valor atual deve ser positivo').optional(),
  purchaseDate: z.string().transform((str) => new Date(str)).optional(),
});

async function getOwnedInvestment(id: string, userId: string) {
  return queryD1One(
    `SELECT id, userId FROM investments WHERE id = ? AND userId = ? LIMIT 1`,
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
    const validatedData = updateInvestmentSchema.parse(body);

    const existingInvestment = await getOwnedInvestment(id, session.user.id);
    if (!existingInvestment) {
      return NextResponse.json({ error: 'Investimento não encontrado' }, { status: 404 });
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
    if (validatedData.initialAmount !== undefined) {
      fields.push('initialAmount = ?');
      values.push(validatedData.initialAmount);
    }
    if (validatedData.currentAmount !== undefined) {
      fields.push('currentAmount = ?');
      values.push(validatedData.currentAmount);
    }
    if (validatedData.purchaseDate !== undefined) {
      fields.push('purchaseDate = ?');
      values.push(validatedData.purchaseDate.toISOString());
    }

    if (fields.length === 0) {
      return NextResponse.json({ error: 'Nenhum campo para atualizar' }, { status: 400 });
    }

    fields.push('updatedAt = ?');
    values.push(new Date().toISOString());
    values.push(id);
    values.push(session.user.id);

    const updated = await executeD1(
      `UPDATE investments
       SET ${fields.join(', ')}
       WHERE id = ? AND userId = ?`,
      values
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar investimento');
    }

    const updatedInvestment = await queryD1One(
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

    return NextResponse.json({
      ...updatedInvestment,
      initialAmount: Number(updatedInvestment?.initialAmount || 0),
      currentAmount: Number(updatedInvestment?.currentAmount || 0),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao atualizar investimento (D1):', error);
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
    const existingInvestment = await getOwnedInvestment(id, session.user.id);
    if (!existingInvestment) {
      return NextResponse.json({ error: 'Investimento não encontrado' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM investments WHERE id = ? AND userId = ?`,
      [id, session.user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar investimento');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar investimento (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
