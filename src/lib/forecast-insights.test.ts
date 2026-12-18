import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { OTHER_CATEGORY, categoryBreakdown, forecastAlerts, monthTotals } from './forecast-insights';

const dec = new Date(2026, 11, 1);
const row = (date: string, amount: number, category: string, type: 'income' | 'expense' = 'expense') => ({ date: `${date}T00:00:00Z`, amount, category, type });

test('month totals use magnitudes and ignore other months', () => {
  const totals = monthTotals([row('2026-12-05', 5000, 'Salário', 'income'), row('2026-12-10', -1200, 'Moradia'), row('2027-01-10', -999, 'Moradia')], dec);
  assert.deepEqual(totals, { income: 5000, expenses: 1200, balance: 3800 });
});

test('category breakdown sorts, shares and folds the tail into one slice', () => {
  const items = ['A', 'B', 'C', 'D'].map((name, index) => row('2026-12-01', -(100 - index * 10), name));
  const slices = categoryBreakdown(items, dec, 'expense', 3);
  assert.deepEqual(slices.map(s => s.name), ['A', 'B', OTHER_CATEGORY]);
  assert.equal(slices[2].value, 150);
  assert.deepEqual(slices[2].members, ['C', 'D']);
  assert.equal(Math.round(slices.reduce((sum, s) => sum + s.share, 0)), 100);
});

test('no alerts for a healthy month', () => {
  assert.deepEqual(forecastAlerts([row('2026-12-05', 5000, 'Salário', 'income'), row('2026-12-10', -1000, 'Moradia')], dec), []);
});

test('negative balance, limit and future months raise alerts in severity order', () => {
  const items = [
    row('2026-12-05', 1000, 'Salário', 'income'), row('2026-12-10', -1500, 'Moradia'),
    row('2027-02-05', -300, 'Moradia'),
  ];
  const alerts = forecastAlerts(items, dec, { expenseLimit: 1200, commitmentPercent: 90 });
  assert.deepEqual(alerts.map(a => a.id), ['negative-balance', 'limit-exceeded', 'future-2027-02']);
});

test('category above previous average is flagged, small differences are not', () => {
  const items = [
    row('2026-12-01', 10000, 'Salário', 'income'),
    row('2026-10-01', -400, 'Alimentação'), row('2026-11-01', -600, 'Alimentação'), row('2026-12-01', -900, 'Alimentação'),
    row('2026-11-01', -100, 'Lazer'), row('2026-12-01', -150, 'Lazer'),
  ];
  const alerts = forecastAlerts(items, dec);
  assert.deepEqual(alerts.map(a => a.category), ['Alimentação']);
});

test('commitment warning respects the configured percent', () => {
  const items = [row('2026-12-01', 1000, 'Salário', 'income'), row('2026-12-01', -850, 'Moradia')];
  assert.equal(forecastAlerts(items, dec, { expenseLimit: null, commitmentPercent: 80 })[0]?.id, 'commitment');
  assert.equal(forecastAlerts(items, dec, { expenseLimit: null, commitmentPercent: 90 }).length, 0);
});
