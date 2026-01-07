import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { calculateBankAccountBalance, calculateProjectedBalance } from '@/lib/balance-calculator';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const projectionDays = parseInt(searchParams.get('projectionDays') || '30');

    // Calcular saldo atual
    const currentBalance = await calculateBankAccountBalance(id, session.user.id);

    // Calcular saldo projetado
    const projectionDate = new Date();
    projectionDate.setDate(projectionDate.getDate() + projectionDays);
    
    const projectedInfo = await calculateProjectedBalance(id, session.user.id, projectionDate);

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
    console.error('Erro ao buscar informações de saldo:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar informações de saldo' },
      { status: 500 }
    );
  }
}