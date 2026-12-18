import assert from 'node:assert/strict';
import test from 'node:test';
import { expenseCategories, monthlySeries, recentTransactions, upcomingCommitments } from './home-dashboard';

const tx = (id: string, date: string, type: string, amount: number, status = 'completed', category = 'Geral', extra = {}) =>
  ({ id, description: id, date, type, amount, status, category: { name: category }, ...extra });

const data = [
  tx('sal-out', '2026-10-05', 'income', 5000),
  tx('alug-out', '2026-10-10', 'expense', 2000, 'completed', 'Moradia'),
  tx('sal-nov', '2026-11-05', 'income', 5000),
  tx('merc-nov', '2026-11-08', 'expense', 1000, 'completed', 'Alimentação'),
  tx('alug-nov', '2026-11-10', 'expense', 2000, 'completed', 'Moradia'),
  tx('cancel', '2026-11-11', 'expense', 999, 'cancelled', 'Moradia'),
  tx('luz-pend', '2026-11-25', 'expense', 300, 'pending', 'Moradia'),
  tx('card-pend', '2026-11-20', 'expense', 150, 'pending', 'Lazer', { creditCardId: 'c1' }),
];

test('monthly series accumulates closing balance month by month', () => {
  const series = monthlySeries(data, new Date(2026, 10, 1), 2);
  assert.deepEqual(series.map((m) => [m.key, m.income, m.expense, m.balance]), [
    ['2026-10', 5000, 2000, 3000],
    ['2026-11', 5000, 3000, 5000],
  ]);
});

test('expense categories ignore pending and cancelled and sum to 100%', () => {
  const slices = expenseCategories(data, new Date(2026, 10, 1));
  assert.deepEqual(slices.map((s) => [s.name, s.value]), [['Moradia', 2000], ['Alimentação', 1000]]);
  assert.equal(Math.round(slices.reduce((sum, s) => sum + s.percentage, 0)), 100);
});

test('recent transactions show the month up to today, newest first', () => {
  const items = recentTransactions(data, new Date(2026, 10, 1), new Date(2026, 10, 15));
  assert.deepEqual(items.map((i) => i.id), ['alug-nov', 'merc-nov', 'sal-nov']);
  assert.deepEqual(recentTransactions(data, new Date(2026, 10, 1), new Date(2026, 10, 15), 'merc').map((i) => i.id), ['merc-nov']);
});

test('upcoming commitments group card purchases into the card invoice', () => {
  const items = upcomingCommitments(data, [{ id: 'c1', name: 'Nubank', dueDay: 28 }], new Date(2026, 10, 15));
  assert.deepEqual(items.map((i) => [i.title, i.amount, i.date.getDate()]), [['luz-pend', 300, 25], ['Fatura Nubank', 150, 28]]);
});
