import { isCompletedLikeStatus } from './transaction-helpers';

// Categorias que representam saldo inicial/transferência de conta e NÃO
// devem ser somadas como receita nem despesa nos totais do mês.
const BALANCE_CATEGORIES = ['saldo em conta', 'saldo inicial', 'transferência entre contas'];

type SummaryTransaction = {
  date: string;
  type: string;
  amount: number;
  status?: string | null;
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

// O saldo do mês consolida o resultado mensal (receitas - despesas)
// com o saldo anterior (openingBalance).
export function calculateTransactionMonthSummary(
  transactions: SummaryTransaction[],
  selectedMonth: Date
) {
  const monthKey = (year: number, month: number) => year * 12 + month;
  const selectedKey = monthKey(selectedMonth.getFullYear(), selectedMonth.getMonth());
  let previousCents = 0;
  let incomeCents = 0;
  let expenseCents = 0;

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

    if (key === selectedKey - 1) {
      if (!isBalance) {
        previousCents += transaction.type === 'income' ? cents : -cents;
      }
    }
    if (key !== selectedKey) continue;
    if (isBalance) continue; // não conta nos totais do mês
    if (transaction.type === 'income') incomeCents += cents;
    else expenseCents += cents;
  }

  const monthlyNetCents = incomeCents - expenseCents;
  const balanceCents = monthlyNetCents + previousCents;

  return {
    openingBalance: previousCents / 100,
    totalIncome: incomeCents / 100,
    totalExpenses: expenseCents / 100,
    monthlyNet: monthlyNetCents / 100,
    balance: balanceCents / 100,
  };
}
