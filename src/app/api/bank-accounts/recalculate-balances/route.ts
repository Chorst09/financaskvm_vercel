import { NextRequest, NextResponse } from 'next/server';
import { updateAllBankAccountBalances, updateBankAccountBalance } from '@/lib/balance-calculator';
import { getSessionUser } from '@/lib/api-session';

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const accountId = typeof body?.accountId === 'string' ? body.accountId : undefined;

    if (accountId) {
      const newBalance = await updateBankAccountBalance(accountId, user.id);

      return NextResponse.json({
        success: true,
        message: 'Saldo da conta recalculado com sucesso',
        accountId,
        newBalance,
      });
    }

    await updateAllBankAccountBalances(user.id);

    return NextResponse.json({
      success: true,
      message: 'Saldos de todas as contas recalculados com sucesso',
    });
  } catch (error) {
    console.error('Erro ao recalcular saldos (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao recalcular saldos',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
