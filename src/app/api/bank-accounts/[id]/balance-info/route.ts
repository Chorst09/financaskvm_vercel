import { NextRequest, NextResponse } from 'next/server';
import { calculateBankAccountBalance, calculateProjectedBalance } from '@/lib/balance-calculator';
import { getSessionUser } from '@/lib/api-session';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const projectionDays = parseInt(searchParams.get('projectionDays') || '30', 10);

    const currentBalance = await calculateBankAccountBalance(id, user.id);

    const projectionDate = new Date();
    projectionDate.setDate(projectionDate.getDate() + projectionDays);

    const projectedInfo = await calculateProjectedBalance(id, user.id, projectionDate);

    return NextResponse.json({
      accountId: id,
      currentBalance,
      projectedBalance: projectedInfo.projectedBalance,
      pendingTransactions: projectedInfo.pendingTransactions,
      projectionDays,
      projectionDate: projectionDate.toISOString(),
      balanceChange: projectedInfo.projectedBalance - currentBalance,
    });
  } catch (error) {
    console.error('Erro ao buscar informações de saldo (D1):', error);
    return NextResponse.json(
      { error: 'Erro ao buscar informações de saldo' },
      { status: 500 }
    );
  }
}
