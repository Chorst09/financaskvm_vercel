import test from 'node:test';
import assert from 'node:assert/strict';
import { getOverdueDueDates } from './due-date-alerts';

test('all overdue alerts contribute to the count and total, which decrease after payment', () => {
  const today = new Date('2026-10-28T00:00:00Z');
  const items = Array.from({ length: 15 }, (_, i) => ({
    id: String(i), amount: 10, dueDate: new Date(`2026-10-${String(i + 1).padStart(2, '0')}T00:00:00Z`),
  }));
  const overdue = getOverdueDueDates(items, today);
  assert.equal(overdue.length, 15);
  assert.equal(overdue.reduce((sum, item) => sum + item.amount, 0), 150);
  assert.equal(overdue[0].id, '14');
  const afterPayment = getOverdueDueDates(items.filter((item) => item.id !== '14'), today);
  assert.equal(afterPayment.length, 14);
  assert.equal(afterPayment.reduce((sum, item) => sum + item.amount, 0), 140);
  assert.equal(afterPayment.some((item) => item.id === '14'), false);
});

test('today, upcoming and missing due dates are not overdue', () => {
  const today = new Date('2026-10-28T00:00:00Z');
  assert.deepEqual(getOverdueDueDates([
    { dueDate: null }, { dueDate: today }, { dueDate: new Date('2026-10-29T00:00:00Z') },
  ], today), []);
});
