import { prisma } from './prisma';
import { subMonths, addMonths } from 'date-fns';
import type { Transaction, CashFlowProjectionPoint } from './types';


/**
 * Identifica transações recorrentes (ex: salários, aluguéis, assinaturas)
 * com base na consistência de descrição e valor nos últimos meses.
 * Esta é uma heurística e pode ser aprimorada.
 */
function identifyRecurringTransactions(transactions: Transaction[], monthsToAnalyze: number): Transaction[] {
  const recurringCandidates = new Map<string, { count: number; totalAmount: number; lastTransaction: Transaction }>();
  const analysisCutoffDate = subMonths(new Date(), monthsToAnalyze);

  const recentTransactions = transactions.filter(t => new Date(t.date) >= analysisCutoffDate);

  for (const t of recentTransactions) {
    // Uma chave de normalização para agrupar transações similares.
    // Simplificação: agrupa por tipo e descrição.
    // Melhoria: usar similaridade de string (e.g., Levenshtein distance).
    const key = `${t.type}-${t.description.toLowerCase().trim().replace(/\s+/g, ' ')}`;
    const entry = recurringCandidates.get(key);

    if (entry) {
      // Verifica se o valor é similar (margem de 10%)
      if (Math.abs(entry.lastTransaction.amount - t.amount) / t.amount < 0.1) {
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
    // Considera recorrente se apareceu em mais da metade dos meses analisados.
    if (value.count >= Math.floor(monthsToAnalyze / 2)) {
      const avgAmount = value.totalAmount / value.count;
      recurringTransactions.push({ ...value.lastTransaction, amount: avgAmount });
    }
  }
  return recurringTransactions;
}

/**
 * Gera uma projeção de fluxo de caixa para os próximos meses.
 * @param userId - ID do usuário.
 * @param currentBalance - Saldo atual de todas as contas.
 * @param projectionMonths - Número de meses para projetar.
 * @returns Uma lista de pontos de projeção.
 */
export async function generateCashFlowProjection(
  userId: string,
  currentBalance: number,
  projectionMonths: number = 6
): Promise<CashFlowProjectionPoint[]> {
  // 1. Buscar transações históricas (ex: últimos 6 meses)
  const [historicalTransactions, activePlan] = await Promise.all([
    prisma.transaction.findMany({
      where: {
        userId,
        date: { gte: subMonths(new Date(), 6) },
      },
    }),
    prisma.financialPlan.findFirst({
      where: { userId, status: 'active' },
    }),
  ]);

  // 2. Identificar transações recorrentes
  const recurring = identifyRecurringTransactions(historicalTransactions as unknown as Transaction[], 6);
  const monthlySavingsTarget = activePlan?.monthlySavingsTarget || 0;

  // 3. Projetar o futuro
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

    recurring.forEach(t => {
        monthEndBalance += (t.type === 'income' ? t.amount : -t.amount);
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