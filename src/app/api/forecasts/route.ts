import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1All } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

function cleanForecastData(data: any) {
  return {
    ...data,
    creditCardId:
      data.creditCardId && data.creditCardId !== 'NO_CARD_SELECTED'
        ? data.creditCardId
        : null,
    explicitBankName:
      !data.creditCardId || data.creditCardId === 'NO_CARD_SELECTED'
        ? data.explicitBankName || null
        : null,
    bankAccountId: data.bankAccountId && data.bankAccountId !== 'none' ? data.bankAccountId : null,
  };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const forecasts = await queryD1All(
      `SELECT id, userId, description, amount, type, category, date, dueDate,
              creditCardId, explicitBankName, bankAccountId, isFixed,
              installmentId, currentInstallment, totalInstallments,
              createdAt, updatedAt, familyId
       FROM forecast_items
       WHERE userId = ?
       ORDER BY datetime(date) DESC`,
      [user.id]
    );

    return NextResponse.json(forecasts);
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

    const data = await request.json();
    const cleanData = cleanForecastData(data);

    const id = crypto.randomUUID();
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
        cleanData.description,
        cleanData.amount,
        cleanData.type,
        cleanData.category,
        cleanData.date ? new Date(cleanData.date).toISOString() : new Date().toISOString(),
        cleanData.dueDate ? new Date(cleanData.dueDate).toISOString() : null,
        cleanData.creditCardId,
        cleanData.explicitBankName,
        cleanData.bankAccountId,
        cleanData.isFixed ? 1 : 0,
        cleanData.installmentId || null,
        cleanData.currentInstallment ?? null,
        cleanData.totalInstallments ?? null,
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
        ...cleanData,
        date: cleanData.date ? new Date(cleanData.date).toISOString() : new Date().toISOString(),
        dueDate: cleanData.dueDate ? new Date(cleanData.dueDate).toISOString() : null,
        createdAt: now,
        updatedAt: now,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao criar previsão (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
