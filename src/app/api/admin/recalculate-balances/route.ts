import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // Buscar todas as contas do usuário
    const accounts = await prisma.bankAccount.findMany({
      where: { userId: session.user.id },
      include: {
        transactions: {
          where: { status: 'completed' },
          orderBy: { date: 'asc' }
        }
      }
    });

    const results = [];

    for (const account of accounts) {
      // Saldo inicial da conta (pode ser 0 ou outro valor)
      const initialBalance = 0; // Assumindo que o saldo inicial é 0
      
      // Calcular saldo baseado nas transações
      let calculatedBalance = initialBalance;
      
      console.log(`\n📊 Recalculando conta: ${account.name}`);
      console.log(`💰 Saldo inicial: R$ ${initialBalance}`);
      console.log(`📝 Total de transações: ${account.transactions.length}`);
      
      for (const transaction of account.transactions) {
        const amount = transaction.type === 'income' 
          ? transaction.amount 
          : -transaction.amount;
        
        calculatedBalance += amount;
        
        console.log(`  ${transaction.type === 'income' ? '➕' : '➖'} ${transaction.description}: R$ ${transaction.amount} (saldo: R$ ${calculatedBalance})`);
      }
      
      console.log(`✅ Saldo final calculado: R$ ${calculatedBalance}`);
      console.log(`📌 Saldo atual no banco: R$ ${account.balance}`);
      
      // Atualizar saldo no banco
      await prisma.bankAccount.update({
        where: { id: account.id },
        data: { balance: calculatedBalance }
      });
      
      results.push({
        accountId: account.id,
        accountName: account.name,
        oldBalance: account.balance,
        newBalance: calculatedBalance,
        transactionsCount: account.transactions.length
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Saldos recalculados com sucesso',
      results
    });
  } catch (error) {
    console.error('Erro ao recalcular saldos:', error);
    return NextResponse.json(
      { error: 'Erro ao recalcular saldos' },
      { status: 500 }
    );
  }
}
