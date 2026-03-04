import { addMonths, subMonths } from 'date-fns';

import { queryD1All, queryD1One } from './d1-client';
import type { CashFlowProjectionPoint, Transaction } from './types';

function identifyRecurringTransactions(transactions: Transaction[], monthsToAnalyze: number): Transaction[] {
  const recurringCandidates = new Map<string, { count: number; totalAmount: number; lastTransaction: Transaction }>();
  const analysisCutoffDate = subMonths(new Date(), monthsToAnalyze);

  const recentTransactions = transactions.filter((t) => new Date(t.date) >= analysisCutoffDate);

  for (const t of recentTransactions) {
    const key = `${t.type}-${t.description.toLowerCase().trim().replace(/\s+/g, ' ')}`;
    const entry = recurringCandidates.get(key);

    if (entry) {
      if (Math.abs(entry.lastTransaction.amount - t.amount) / Math.max(1, t.amount) < 0.1) {
        entry.count++;
        entry.totalAmount += t.amount;
        entry.lastTransaction = t;
      }
    } else {
      recurringCandidates.set(key, { count: 1, totalAmount: t.amount, lastTransaction: t });
    }
  }

  const recurringTransactions: Transaction[] = [];
  for (const [, value] of recurringCandidates.entries()) {
    if (value.count >= Math.floor(monthsToAnalyze / 2)) {
      const avgAmount = value.totalAmount / value.count;
      recurringTransactions.push({ ...value.lastTransaction, amount: avgAmount });
    }
  }
  return recurringTransactions;
}

export async function generateCashFlowProjection(
  userId: string,
  currentBalance: number,
  projectionMonths: number = 6
): Promise<CashFlowProjectionPoint[]> {
  const [historicalTransactionsRows, activePlan] = await Promise.all([
    queryD1All(
      `SELECT id, userId, description, amount, type, date, status, categoryId, bankAccountId, creditCardId, createdAt, updatedAt, familyId
       FROM transactions
       WHERE userId = ?
         AND datetime(date) >= datetime(?)`,
      [userId, subMonths(new Date(), 6).toISOString()]
    ),
    queryD1One(
      `SELECT monthlySavingsTarget
       FROM financial_plans
       WHERE userId = ? AND status = 'active'
       ORDER BY datetime(updatedAt) DESC
       LIMIT 1`,
      [userId]
    ),
  ]);

  const historicalTransactions: Transaction[] = historicalTransactionsRows.map((row: any) => ({
    ...row,
    amount: Number(row.amount || 0),
  }));

  const recurring = identifyRecurringTransactions(historicalTransactions, 6);
  const monthlySavingsTarget = Number(activePlan?.monthlySavingsTarget || 0);

  const projection: CashFlowProjectionPoint[] = [
    {
      date: new Date().toISOString(),
      projectedBalance: currentBalance,
      targetBalance: currentBalance,
    },
  ];

  let lastBalance = currentBalance;
  let lastTargetBalance = currentBalance;

  for (let i = 1; i <= projectionMonths; i++) {
    const projectionDate = addMonths(new Date(), i);
    let monthEndBalance = lastBalance;
    const monthEndTargetBalance = lastTargetBalance + monthlySavingsTarget;

    recurring.forEach((t) => {
      monthEndBalance += t.type === 'income' ? t.amount : -t.amount;
    });

    projection.push({
      date: projectionDate.toISOString(),
      projectedBalance: monthEndBalance,
      targetBalance: monthEndTargetBalance,
    });

    lastBalance = monthEndBalance;
    lastTargetBalance = monthEndTargetBalance;
  }

  return projection;
}
