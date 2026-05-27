import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1All } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';
import { z } from 'zod';

const forecastItemSchema = z.object({
  id: z.string().optional(),
  description: z.string().min(1),
  amount: z.number(),
  type: z.enum(['income', 'expense']),
  category: z.string().min(1),
  date: z.string(),
  dueDate: z.string().optional(),
  creditCardId: z.string().optional(),
  explicitBankName: z.string().optional(),
  bankAccountId: z.string().optional(),
  isFixed: z.boolean().optional(),
  installmentId: z.string().optional(),
  currentInstallment: z.number().optional(),
  totalInstallments: z.number().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const filters: string[] = [];
    const params: any[] = [user.id];

    if (startDate && endDate) {
      filters.push('AND datetime(date) >= datetime(?) AND datetime(date) <= datetime(?)');
      params.push(new Date(startDate).toISOString(), new Date(endDate).toISOString());
    }

    const forecastItems = await queryD1All(
      `SELECT id, userId, description, amount, type, category, date, dueDate,
              creditCardId, explicitBankName, bankAccountId, isFixed,
              installmentId, currentInstallment, totalInstallments,
              createdAt, updatedAt, familyId
       FROM forecast_items
       WHERE userId = ? ${filters.join(' ')}
       ORDER BY datetime(date) DESC`,
      params
    );

    return NextResponse.json(forecastItems);
  } catch (error) {
    console.error('Erro ao buscar previsões (D1):', error);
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
    const validatedData = forecastItemSchema.parse(body);

    const id = validatedData.id || crypto.randomUUID();
    const now = new Date().toISOString();

    const inserted = await executeD1(
      `INSERT INTO forecast_items (
         id, userId, description, amount, type, category, date, dueDate,
         creditCardId, explicitBankName, bankAccountId, isFixed,
         installmentId, currentInstallment, totalInstallments, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        validatedData.description,
        validatedData.amount,
        validatedData.type,
        validatedData.category,
        new Date(validatedData.date).toISOString(),
        validatedData.dueDate ? new Date(validatedData.dueDate).toISOString() : null,
        validatedData.creditCardId || null,
        validatedData.explicitBankName || null,
        validatedData.bankAccountId || null,
        validatedData.isFixed ? 1 : 0,
        validatedData.installmentId || null,
        validatedData.currentInstallment ?? null,
        validatedData.totalInstallments ?? null,
        now,
        now,
      ]
    );

    if (!inserted.success) {
      throw new Error(inserted.error || 'Erro ao criar previsão');
    }

    return NextResponse.json(
      {
        id,
        userId: user.id,
        ...validatedData,
        date: new Date(validatedData.date).toISOString(),
        dueDate: validatedData.dueDate ? new Date(validatedData.dueDate).toISOString() : null,
        isFixed: Boolean(validatedData.isFixed),
        createdAt: now,
        updatedAt: now,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao criar previsão (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
