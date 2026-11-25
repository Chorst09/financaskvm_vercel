import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getTransactionMonthKey,
  getTransactionSortTime,
  isTransactionInMonth,
} from './transaction-helpers';

test('getTransactionMonthKey preserves calendar month regardless of UTC midnight', () => {
  assert.equal(getTransactionMonthKey('2026-11-01T00:00:00.000Z'), '2026-11');
  assert.equal(getTransactionMonthKey('2026-01-01'), '2026-01');
  assert.equal(getTransactionMonthKey('invalid-date'), null);
});

test('isTransactionInMonth matches local selected month with calendar date prefix', () => {
  const nov = new Date(2026, 10, 1);
  const oct = new Date(2026, 9, 1);
  assert.equal(isTransactionInMonth('2026-11-01T00:00:00.000Z', nov), true);
  assert.equal(isTransactionInMonth('2026-11-01T00:00:00.000Z', oct), false);
});

test('getTransactionSortTime sorts calendar dates chronologically without timezone inversion', () => {
  const t1 = getTransactionSortTime('2026-11-01T00:00:00.000Z');
  const t2 = getTransactionSortTime('2026-11-02');
  assert.ok(t2 > t1);
});
