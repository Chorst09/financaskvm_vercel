import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { updateAllBankAccountBalances, updateBankAccountBalance } from '@/lib/balance-calculator';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { accountId } = body;

    if (accountId) {
      // Recalcular saldo de uma conta específica
      const newBalance = await updateBankAccountBalance(accountId, session.user.id);
      
      return NextResponse.json({
        success: true,
        message: 'Saldo da conta recalculado com sucesso',
        accountId,
        newBalance,
      });
    } else {
      // Recalcular saldos de todas as contas do usuário
      await updateAllBankAccountBalances(session.user.id);
      
      return NextResponse.json({
        success: true,
        message: 'Saldos de todas as contas recalculados com sucesso',
      });
    }
  } catch (error) {
    console.error('Erro ao recalcular saldos:', error);
    return NextResponse.json(
      { 
        error: 'Erro ao recalcular saldos',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}