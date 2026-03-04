import { NextRequest, NextResponse } from 'next/server';
import { queryD1All } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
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

    const formattedForecasts = forecasts.map((f: any) => ({
      id: f.id,
      description: f.description,
      amount: Number(f.amount || 0),
      type: f.type,
      category: f.category,
      date: f.date,
      creditCardId: f.creditCardId || undefined,
      explicitBankName: f.explicitBankName || undefined,
      bankAccountId: f.bankAccountId || undefined,
      isFixed: Boolean(f.isFixed),
      installmentId: f.installmentId || undefined,
      currentInstallment: f.currentInstallment || undefined,
      totalInstallments: f.totalInstallments || undefined,
    }));

    return NextResponse.json(formattedForecasts);
  } catch (error) {
    console.error('Erro ao buscar previsões (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao buscar previsões',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
