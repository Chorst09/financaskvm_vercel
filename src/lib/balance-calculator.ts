import { prisma } from './prisma';

/**
 * Calcula o saldo atual de uma conta bancária baseado nas transações
 */
export async function calculateBankAccountBalance(
  bankAccountId: string,
  familyId: string,
  upToDate?: Date
): Promise<number> {
  try {
    // Buscar a conta para obter o saldo inicial
    const account = await prisma.bankAccount.findFirst({
      where: {
        id: bankAccountId,
        familyId: familyId,
      },
    });

    if (!account) {
      throw new Error('Conta bancária não encontrada');
    }

    // Buscar todas as transações da conta até a data especificada
    const whereClause: any = {
      bankAccountId: bankAccountId,
      familyId: familyId,
      status: 'completed', // Apenas transações completadas
    };

    if (upToDate) {
      whereClause.date = {
        lte: upToDate,
      };
    }

    const transactions = await prisma.transaction.findMany({
      where: whereClause,
      select: {
        amount: true,
        type: true,
      },
    });

    console.log(`💰 [Balance Calculator] Conta ${account.name}: ${transactions.length} transações`);

    // IMPORTANTE: Recalcular do ZERO, ignorando o saldo atual que pode estar errado
    // O saldo inicial deve ser 0, e calculamos baseado apenas nas transações
    let calculatedBalance = 0; // Sempre começar do zero

    for (const transaction of transactions) {
      // Aplicar o sinal correto baseado no tipo da transação
      const amount = transaction.type === 'income' ? transaction.amount : -transaction.amount;
      calculatedBalance += amount;
      
      const sign = amount >= 0 ? '+' : '';
      console.log(`  ${transaction.type === 'income' ? '➕' : '➖'} ${transaction.type}: ${sign}R$ ${amount} (novo saldo: R$ ${calculatedBalance})`);
    }

    console.log(`✅ [Balance Calculator] Saldo final calculado: R$ ${calculatedBalance}`);
    return calculatedBalance;
  } catch (error) {
    console.error('Erro ao calcular saldo da conta:', error);
    throw error;
  }
}

/**
 * Atualiza o saldo de uma conta bancária baseado nas transações
 */
export async function updateBankAccountBalance(
  bankAccountId: string,
  familyId: string
): Promise<number> {
  try {
    console.log(`🔄 [updateBankAccountBalance] Iniciando para conta ${bankAccountId}, família ${familyId}`);
    
    const newBalance = await calculateBankAccountBalance(bankAccountId, familyId);
    
    console.log(`💾 [updateBankAccountBalance] Atualizando saldo no banco para R$ ${newBalance}`);
    
    const updatedAccount = await prisma.bankAccount.update({
      where: { id: bankAccountId },
      data: { balance: newBalance },
    });
    
    console.log(`✅ [updateBankAccountBalance] Saldo atualizado com sucesso: R$ ${updatedAccount.balance}`);
    
    return newBalance;
  } catch (error) {
    console.error('❌ [updateBankAccountBalance] Erro ao atualizar saldo da conta:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'N/A');
    throw error;
  }
}

/**
 * Atualiza os saldos de todas as contas bancárias de uma família
 */
export async function updateAllBankAccountBalances(familyId: string): Promise<void> {
  try {
    const accounts = await prisma.bankAccount.findMany({
      where: { familyId },
      select: { id: true },
    });

    for (const account of accounts) {
      await updateBankAccountBalance(account.id, familyId);
    }
  } catch (error) {
    console.error('Erro ao atualizar saldos das contas:', error);
    throw error;
  }
}

/**
 * Calcula o saldo projetado de uma conta considerando transações futuras/previsões
 */
export async function calculateProjectedBalance(
  bankAccountId: string,
  familyId: string,
  projectionDate: Date
): Promise<{
  currentBalance: number;
  projectedBalance: number;
  pendingTransactions: number;
}> {
  try {
    const currentBalance = await calculateBankAccountBalance(bankAccountId, familyId, new Date());
    
    // Buscar transações pendentes e futuras
    const pendingTransactions = await prisma.transaction.findMany({
      where: {
        bankAccountId: bankAccountId,
        familyId: familyId,
        OR: [
          { status: 'pending' },
          {
            status: 'completed',
            date: {
              gt: new Date(),
              lte: projectionDate,
            },
          },
        ],
      },
      select: {
        amount: true,
        type: true,
        status: true,
      },
    });

    let projectedBalance = currentBalance;
    let pendingAmount = 0;

    for (const transaction of pendingTransactions) {
      const amount = transaction.type === 'income' ? transaction.amount : -transaction.amount;
      
      if (transaction.status === 'pending') {
        pendingAmount += amount;
      }
      
      projectedBalance += amount;
    }

    return {
      currentBalance,
      projectedBalance,
      pendingTransactions: pendingAmount,
    };
  } catch (error) {
    console.error('Erro ao calcular saldo projetado:', error);
    throw error;
  }
}