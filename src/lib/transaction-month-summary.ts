import { isCompletedLikeStatus } from './transaction-helpers';

type SummaryTransaction = {
  date: string;
  type: string;
  amount: number;
  status?: string | null;
};

// Each month's result is independent: a previous shortfall already settled
// through the user's monthly transactions must not be charged again.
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
    if (key === selectedKey - 1) {
      previousCents += transaction.type === 'income' ? cents : -cents;
    }
    if (key !== selectedKey) continue;
    if (transaction.type === 'income') incomeCents += cents;
    else expenseCents += cents;
  }

  return {
    openingBalance: previousCents / 100,
    totalIncome: incomeCents / 100,
    totalExpenses: expenseCents / 100,
    balance: (incomeCents - expenseCents) / 100,
  };
}
