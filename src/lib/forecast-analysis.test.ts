import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { forecastCalendarMonth, forecastMagnitude, forecastMonthKey, forecastMonthlyProjection, isCardForecast } from './forecast-analysis';

const expense = { date: '2026-10-01T00:00:00Z', amount: -100, type: 'expense' as const, category: 'Casa' };

test('forecast month stays in October even when UTC midnight falls in September locally', () => {
  assert.equal(forecastMonthKey(expense.date), '2026-10');
  const month = forecastCalendarMonth(expense.date);
  assert.equal(month.getMonth(), 9);
  assert.equal(month.getDate(), 1);
  assert.equal(forecastMonthKey('invalid'), null);
});

test('projection has six ordered months, crosses years and never double counts UTC dates', () => {
  const rows = forecastMonthlyProjection([
    expense,
    { ...expense, date: '2026-09-01T00:00:00Z', amount: 900 },
    { ...expense, date: '2026-12-01T00:00:00Z', amount: 200 },
    { ...expense, date: '2027-01-01T00:00:00Z', amount: 300, type: 'income' },
    { ...expense, amount: Number.NaN },
    { ...expense, amount: Number.POSITIVE_INFINITY },
  ], new Date(2026, 9, 1));
  assert.deepEqual(rows.map(row => row.key), ['2026-10', '2026-11', '2026-12', '2027-01', '2027-02', '2027-03']);
  assert.equal(rows[0].expenses, 100);
  assert.equal(rows[1].expenses, 0);
  assert.equal(rows[2].expenses, 200);
  assert.equal(rows[3].income, 300);
  assert.equal(rows.reduce((sum, row) => sum + row.expenses, 0), 300);
});

test('card charts include custom categories with a card or explicit bank and exclude income', () => {
  assert.equal(isCardForecast({ ...expense, creditCardId: 'card-1' }), true);
  assert.equal(isCardForecast({ ...expense, explicitBankName: 'Banco' }), true);
  assert.equal(isCardForecast(expense, true), true);
  assert.equal(isCardForecast(expense), false);
  assert.equal(isCardForecast({ ...expense, type: 'income', creditCardId: 'card-1' }), false);
});

test('amounts normalize signs and ignore invalid numbers; empty projections keep zeroes', () => {
  assert.equal(forecastMagnitude(-120.5), 120.5);
  assert.equal(forecastMagnitude(Number.NaN), 0);
  assert.equal(forecastMagnitude(Number.POSITIVE_INFINITY), 0);
  assert.ok(forecastMonthlyProjection([], new Date(2026, 9, 1)).every(row => row.income === 0 && row.expenses === 0));
});
