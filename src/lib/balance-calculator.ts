import { executeD1, queryD1All, queryD1One } from './d1-client';

/**
 * Calcula o saldo atual de uma conta bancária baseado nas transações
 */
export async function calculateBankAccountBalance(
  bankAccountId: string,
  userId: string,
  upToDate?: Date
): Promise<number> {
  try {
    const account = await queryD1One(
      `SELECT id, name, balance
       FROM bank_accounts
       WHERE id = ? AND userId = ?
       LIMIT 1`,
      [bankAccountId, userId]
    );

    if (!account) {
      throw new Error('Conta bancária não encontrada');
    }

    const where: string[] = ['bankAccountId = ?', 'userId = ?', "status = 'completed'"];
    const params: any[] = [bankAccountId, userId];

    if (upToDate) {
      where.push('datetime(date) <= datetime(?)');
      params.push(upToDate.toISOString());
    }

    const transactions = await queryD1All(
      `SELECT amount, type
       FROM transactions
       WHERE ${where.join(' AND ')}`,
      params
    );

    let calculatedBalanceCents = Math.round(Number(account.balance || 0) * 100);

    for (const transaction of transactions) {
      const rawAmount = Number(transaction.amount || 0);
      if (!Number.isFinite(rawAmount)) continue;
      const cents = Math.round(Math.abs(rawAmount) * 100);
      if (transaction.type === 'income') {
        calculatedBalanceCents += cents;
      } else if (transaction.type === 'expense') {
        calculatedBalanceCents -= cents;
      } else {
        calculatedBalanceCents += Math.round(rawAmount * 100);
      }
    }

    return calculatedBalanceCents / 100;
  } catch (error) {
    console.error('Erro ao calcular saldo da conta (D1):', error);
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

    const updated = await executeD1(
      `UPDATE bank_accounts
       SET balance = ?, updatedAt = ?
       WHERE id = ? AND userId = ?`,
      [newBalance, new Date().toISOString(), bankAccountId, userId]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar saldo da conta');
    }

    return newBalance;
  } catch (error) {
    console.error('Erro ao atualizar saldo da conta (D1):', error);
    throw error;
  }
}

/**
 * Atualiza os saldos de todas as contas bancárias de um usuário
 */
export async function updateAllBankAccountBalances(userId: string): Promise<void> {
  try {
    const accounts = await queryD1All(
      `SELECT id
       FROM bank_accounts
       WHERE userId = ?`,
      [userId]
    );

    for (const account of accounts) {
      await updateBankAccountBalance(account.id, userId);
    }
  } catch (error) {
    console.error('Erro ao atualizar saldos das contas (D1):', error);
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

    const pendingTransactions = await queryD1All(
      `SELECT amount, type, status
       FROM transactions
       WHERE bankAccountId = ?
         AND userId = ?
         AND (
           status = 'pending'
           OR (
             status = 'completed'
             AND datetime(date) > datetime(?)
             AND datetime(date) <= datetime(?)
           )
         )`,
      [bankAccountId, userId, new Date().toISOString(), projectionDate.toISOString()]
    );

    let projectedBalance = currentBalance;
    let pendingAmount = 0;

    for (const transaction of pendingTransactions) {
      const numericAmount = Number(transaction.amount || 0);
      const amount = transaction.type === 'income' ? numericAmount : -numericAmount;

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
    console.error('Erro ao calcular saldo projetado (D1):', error);
    throw error;
  }
}
