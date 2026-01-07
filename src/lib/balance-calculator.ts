import { prisma } from './prisma';

/**
 * Calcula o saldo atual de uma conta bancária baseado nas transações
 */
export async function calculateBankAccountBalance(
  bankAccountId: string,
  userId: string,
  upToDate?: Date
): Promise<number> {
  try {
    // Buscar a conta para obter o saldo inicial
    const account = await prisma.bankAccount.findFirst({
      where: {
        id: bankAccountId,
        userId: userId,
      },
    });

    if (!account) {
      throw new Error('Conta bancária não encontrada');
    }

    // Buscar todas as transações da conta até a data especificada
    const whereClause: any = {
      bankAccountId: bankAccountId,
      userId: userId,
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

    // Calcular o saldo baseado nas transações
    let calculatedBalance = account.balance; // Saldo inicial da conta

    for (const transaction of transactions) {
      if (transaction.type === 'income') {
        calculatedBalance += transaction.amount;
      } else if (transaction.type === 'expense') {
        calculatedBalance -= transaction.amount;
      }
    }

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
  userId: string
): Promise<number> {
  try {
    const newBalance = await calculateBankAccountBalance(bankAccountId, userId);

    await prisma.bankAccount.update({
      where: { id: bankAccountId },
      data: { balance: newBalance },
    });

    return newBalance;
  } catch (error) {
    console.error('Erro ao atualizar saldo da conta:', error);
    throw error;
  }
}

/**
 * Atualiza os saldos de todas as contas bancárias de um usuário
 */
export async function updateAllBankAccountBalances(userId: string): Promise<void> {
  try {
    const accounts = await prisma.bankAccount.findMany({
      where: { userId },
      select: { id: true },
    });

    for (const account of accounts) {
      await updateBankAccountBalance(account.id, userId);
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
  userId: string,
  projectionDate: Date
): Promise<{
  currentBalance: number;
  projectedBalance: number;
  pendingTransactions: number;
}> {
  try {
    const currentBalance = await calculateBankAccountBalance(bankAccountId, userId, new Date());
    
    // Buscar transações pendentes e futuras
    const pendingTransactions = await prisma.transaction.findMany({
      where: {
        bankAccountId: bankAccountId,
        userId: userId,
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