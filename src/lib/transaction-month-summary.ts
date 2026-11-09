import { isCompletedLikeStatus } from './transaction-helpers';

// Categorias que representam saldo inicial/transferência de conta e NÃO
// devem ser somadas como receita nem despesa nos totais do mês.
const BALANCE_CATEGORIES = ['saldo em conta', 'saldo inicial', 'transferência entre contas'];

type SummaryTransaction = {
  date: string;
  type: string;
  amount: number;
  status?: string | null;
  description?: string | null;
  // category pode vir como string (types.ts) ou como objeto { name } (api-client.ts)
  category?: string | { name?: string } | null;
};

function getCategoryName(category?: string | { name?: string } | null): string {
  if (!category) return '';
  if (typeof category === 'string') return category;
  return category.name ?? '';
}

function isBalanceCategory(category?: string | { name?: string } | null): boolean {
  const name = getCategoryName(category).toLowerCase().trim();
  if (!name) return false;
  return BALANCE_CATEGORIES.includes(name);
}

const monthKey = (year: number, month: number) => year * 12 + month;

/**
 * Encontra o mês âncora a partir do qual os saldos se propagam.
 * Se houver transação explícita de "ajuste de saldo" ou "saldo inicial",
 * o mês desse ajuste é o ponto de partida (isolando dados de teste do passado).
 * Caso contrário, usa o mês mais antigo de transação do usuário (ou default Outubro/2026).
 */
function findAnchorMonthKey(transactions: SummaryTransaction[]): number {
  let adjustmentKey: number | null = null;
  let earliestKey: number | null = null;

  for (const t of transactions) {
    if (!isCompletedLikeStatus(t.status)) continue;
    const match = /^(\d{4})-(\d{2})-\d{2}/.exec(t.date);
    if (!match) continue;
    const key = monthKey(Number(match[1]), Number(match[2]) - 1);

    if (earliestKey === null || key < earliestKey) {
      earliestKey = key;
    }

    const desc = (t.description || '').toLowerCase();
    const cat = getCategoryName(t.category).toLowerCase();
    if (desc.includes('ajuste de saldo') || cat.includes('saldo inicial')) {
      if (adjustmentKey === null || key > adjustmentKey) {
        adjustmentKey = key;
      }
    }
  }

  if (adjustmentKey !== null) return adjustmentKey;

  const defaultAnchor = monthKey(2026, 9); // Outubro 2026
  if (earliestKey !== null && earliestKey > defaultAnchor) {
    return earliestKey;
  }
  return earliestKey !== null ? earliestKey : defaultAnchor;
}

// O saldo do mês consolida o resultado mensal (receitas - despesas)
// com o saldo anterior (openingBalance).
export function calculateTransactionMonthSummary(
  transactions: SummaryTransaction[],
  selectedMonth: Date
) {
  const selectedKey = monthKey(selectedMonth.getFullYear(), selectedMonth.getMonth());

  const monthMap = new Map<number, { incomeCents: number; expenseCents: number; netCents: number }>();
  const getMonthEntry = (k: number) => {
    let entry = monthMap.get(k);
    if (!entry) {
      entry = { incomeCents: 0, expenseCents: 0, netCents: 0 };
      monthMap.set(k, entry);
    }
    return entry;
  };

  for (const transaction of transactions) {
    if (!isCompletedLikeStatus(transaction.status)) continue;
    // Dates represent calendar days, regardless of the browser's timezone.
    const match = /^(\d{4})-(\d{2})-\d{2}/.exec(transaction.date);
    if (!match) continue;
    const key = monthKey(Number(match[1]), Number(match[2]) - 1);
    const cents = Math.round(Math.abs(transaction.amount) * 100);
    if (transaction.type !== 'income' && transaction.type !== 'expense') continue;

    // "Saldo em Conta" e similares não entram nos totais — são apenas
    // ajuste de saldo inicial, não receita/despesa real do mês.
    const isBalance = isBalanceCategory(transaction.category);
    if (isBalance) continue;

    const entry = getMonthEntry(key);
    if (transaction.type === 'income') {
      entry.incomeCents += cents;
    } else {
      entry.expenseCents += cents;
    }
    entry.netCents = entry.incomeCents - entry.expenseCents;
  }

  const anchorKey = findAnchorMonthKey(transactions);

  let previousCents = 0;

  if (selectedKey <= anchorKey) {
    // Para o mês âncora ou meses anteriores, o saldo anterior é o resultado do mês imediatamente anterior
    const prevEntry = monthMap.get(selectedKey - 1);
    previousCents = prevEntry ? prevEntry.netCents : 0;
  } else {
    // Para meses posteriores à âncora, propaga o saldo acumulado desde a âncora:
    // saldo(âncora) = saldo_anterior(âncora) + resultado(âncora)
    const anchorPrev = monthMap.get(anchorKey - 1);
    let runningBalance = anchorPrev ? anchorPrev.netCents : 0;
    const anchorEntry = monthMap.get(anchorKey);
    if (anchorEntry) runningBalance += anchorEntry.netCents;

    for (let k = anchorKey + 1; k < selectedKey; k++) {
      const entry = monthMap.get(k);
      if (entry) runningBalance += entry.netCents;
    }
    previousCents = runningBalance;
  }

  const currentEntry = getMonthEntry(selectedKey);
  const monthlyNetCents = currentEntry.netCents;
  const balanceCents = monthlyNetCents + previousCents;

  return {
    openingBalance: previousCents / 100,
    totalIncome: currentEntry.incomeCents / 100,
    totalExpenses: currentEntry.expenseCents / 100,
    monthlyNet: monthlyNetCents / 100,
    balance: balanceCents / 100,
  };
}
