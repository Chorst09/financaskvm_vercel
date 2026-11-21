import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareBackup } from './backup-restore';

const target = { userId: 'new-owner', familyId: 'new-family' };
const account = { id: 'account-1', userId: 'old-owner', familyId: 'old-family', name: 'Account', accountNumber: '1', accountType: 'checking', balance: 10, agency: '2', accountLimit: 30 };

test('backup restores scalar fields, dates and JSON while replacing source ownership', () => {
  const date = '2026-10-29T00:00:00.000Z';
  const rows = prepareBackup({ data: { bankAccounts: [account], forecastItems: [{ id: 'forecast-1', userId: 'old', familyId: 'old', description: 'Paid', amount: 12, type: 'expense', category: 'Other', date, paidAt: date, createdAt: date, updatedAt: date }] } }, target);
  assert.deepEqual(rows.bankAccounts[0], { ...account, ...target });
  assert.equal(rows.forecastItems[0].paidAt.toISOString(), date);
  assert.equal(rows.forecastItems[0].createdAt.toISOString(), date);
});

test('backup rejects malformed, empty, unknown, duplicated or incomplete data before any deletion', () => {
  for (const payload of [{}, { bankAccounts: [] }, { bankAccounts: [account], futureTable: [{ id: 'x' }] }, { bankAccounts: [account, account] }, { bankAccounts: [{ id: 'missing-required' }] }, { bankAccounts: [{ ...account, balance: 'not-a-number' }] }, { bankAccounts: [{ ...account, privateField: 1 }] }]) {
    assert.throws(() => prepareBackup(payload, target));
  }
});

test('legacy table aliases are counted once and conflicting aliases fail closed', () => {
  const category = { id: 'cat', name: 'Category', type: 'expense' };
  assert.equal(prepareBackup({ backupData: { data: { categories: [category], customCategories: [category] } } }, target).categories.length, 1);
  assert.throws(() => prepareBackup({ categories: [category], customCategories: [{ ...category, name: 'Other' }] }, target));
});
