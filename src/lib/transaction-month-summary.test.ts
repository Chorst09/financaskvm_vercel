import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateTransactionMonthSummary } from './transaction-month-summary';

const entry = (date: string, type: string, amount: number, status = 'completed') =>
  ({ date, type, amount, status });

const transactions = [
  entry('2026-01-10', 'expense', 2164.33),
  entry('2026-02-01T00:00:00.000Z', 'income', 16677, 'paid'),
  entry('2026-02-20', 'expense', -18296.28),
  entry('2026-02-21', 'expense', 100, 'pending'),
  entry('2026-02-22', 'income', 100, 'cancelled'),
  entry('2026-03-01', 'income', 2000),
  entry('2026-03-15', 'expense', 1000),
];

test('February includes the previous January deficit in balance', () => {
  assert.deepEqual(calculateTransactionMonthSummary(transactions, new Date(2026, 1, 1)), {
    openingBalance: -2164.33,
    totalIncome: 16677,
    totalExpenses: 18296.28,
    monthlyNet: -1619.28,
    balance: -3783.61,
  });
});

test('following months accumulate previous balance and combine with their own result', () => {
  const march = calculateTransactionMonthSummary(transactions, new Date(2026, 2, 1));
  assert.equal(march.openingBalance, -3783.61);
  assert.equal(march.monthlyNet, 1000);
  assert.equal(march.balance, -2783.61);
  const april = calculateTransactionMonthSummary(transactions, new Date(2026, 3, 1));
  assert.equal(april.openingBalance, -2783.61);
  assert.equal(april.monthlyNet, 0);
  assert.equal(april.balance, -2783.61);
});

test('previous month reference crosses the year boundary and rounds cents', () => {
  const result = calculateTransactionMonthSummary([
    entry('2025-12-31', 'income', 0.1),
    entry('2025-12-31', 'income', 0.2),
  ], new Date(2026, 0, 1));
  assert.equal(result.openingBalance, 0.3);
  assert.equal(result.monthlyNet, 0);
  assert.equal(result.balance, 0.3);
});
