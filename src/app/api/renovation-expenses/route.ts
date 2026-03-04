import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const renovationExpenseSchema = z.object({
  renovationId: z.string().min(1, 'ID da renovação é obrigatório'),
  description: z.string().min(1, 'Descrição é obrigatória'),
  amount: z.number().positive('Valor deve ser positivo'),
  category: z.string().optional(),
  date: z.string().transform((str) => new Date(str).toISOString()),
  supplier: z.string().optional(),
  notes: z.string().optional(),
});

function formatExpense(row: any) {
  return {
    id: row.id,
    userId: row.userId,
    renovationId: row.renovationId,
    description: row.description,
    amount: Number(row.amount || 0),
    category: row.category,
    date: row.date,
    supplier: row.supplier,
    notes: row.notes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    familyId: row.familyId,
    renovation: row.renovation_id
      ? {
          id: row.renovation_id,
          name: row.renovation_name,
        }
      : undefined,
  };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const renovationId = searchParams.get('renovationId');

    const filters: string[] = [];
    const params: any[] = [user.id];

    if (renovationId) {
      filters.push('AND re.renovationId = ?');
      params.push(renovationId);
    }

    const expenses = await queryD1All(
      `SELECT
         re.id,
         re.userId,
         re.renovationId,
         re.description,
         re.amount,
         re.category,
         re.date,
         re.supplier,
         re.notes,
         re.createdAt,
         re.updatedAt,
         re.familyId,
         r.id as renovation_id,
         r.name as renovation_name
       FROM renovation_expenses re
       LEFT JOIN renovations r ON r.id = re.renovationId
       WHERE re.userId = ? ${filters.join(' ')}
       ORDER BY datetime(re.createdAt) DESC`,
      params
    );

    return NextResponse.json(expenses.map(formatExpense));
  } catch (error) {
    console.error('Erro ao buscar despesas de renovação (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = renovationExpenseSchema.parse(body);

    const renovation = await queryD1One(
      `SELECT id, name
       FROM renovations
       WHERE id = ? AND userId = ?
       LIMIT 1`,
      [validatedData.renovationId, user.id]
    );

    if (!renovation) {
      return NextResponse.json({ error: 'Renovação não encontrada' }, { status: 404 });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const inserted = await executeD1(
      `INSERT INTO renovation_expenses (
         id, userId, renovationId, description, amount, category, date,
         supplier, notes, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        validatedData.renovationId,
        validatedData.description,
        validatedData.amount,
        validatedData.category || null,
        validatedData.date,
        validatedData.supplier || null,
        validatedData.notes || null,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar despesa');
    }

    return NextResponse.json(
      formatExpense({
        id,
        userId: user.id,
        renovationId: validatedData.renovationId,
        description: validatedData.description,
        amount: validatedData.amount,
        category: validatedData.category || null,
        date: validatedData.date,
        supplier: validatedData.supplier || null,
        notes: validatedData.notes || null,
        createdAt: now,
        updatedAt: now,
        familyId: null,
        renovation_id: renovation.id,
        renovation_name: renovation.name,
      }),
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao criar despesa de renovação (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
