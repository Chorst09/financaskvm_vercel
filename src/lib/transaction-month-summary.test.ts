import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateTransactionMonthSummary } from './transaction-month-summary';

const entry = (date: string, type: string, amount: number, status = 'completed', description?: string, category?: string) =>
  ({ date, type, amount, status, description, category });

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

test('April sums all income correctly including Saldo em Conta to 16804.14', () => {
  const aprilTxs = [
    entry('2026-04-01', 'income', 255, 'completed', 'Saldo Brabesco', 'Saldo em Conta'),
    entry('2026-04-05', 'income', 206.50, 'completed', 'Plano de Saude', 'Outras Receitas'),
    entry('2026-04-07', 'income', 2000, 'completed', 'Ajuda de Custo', 'Outras Receitas'),
    entry('2026-04-08', 'income', 209.64, 'completed', 'Plano de Saude e Celular', 'Outras Receitas'),
    entry('2026-04-09', 'income', 300, 'completed', 'Venda Macbook', 'Outras Receitas'),
    entry('2026-04-09', 'income', 200, 'completed', 'Venda Macbook', 'Outras Receitas'),
    entry('2026-04-15', 'income', 13633, 'completed', 'Salário Double', 'Salário'),
  ];
  const summary = calculateTransactionMonthSummary(aprilTxs, new Date(2026, 3, 1));
  assert.equal(summary.totalIncome, 16804.14);
});

test('November carries October deficit and December pulls November closing balance', () => {
  const userTxs = [
    // Dados de teste antigos de 2025 (não devem contaminar 2026)
    entry('2025-01-10', 'income', 58368.45),
    entry('2025-01-10', 'expense', 2012.79),
    // Outubro 2026 com ajuste de saldo
    entry('2026-10-09', 'income', 5641.95, 'completed', 'Ajuste de saldo'),
    entry('2026-10-15', 'income', 10725.16),
    entry('2026-10-20', 'expense', 17116.85),
    // Novembro 2026
    entry('2026-11-04', 'income', 200),
    entry('2026-11-08', 'income', 2200),
    entry('2026-11-09', 'expense', 1933.92),
  ];

  // Outubro 2026
  const oct = calculateTransactionMonthSummary(userTxs, new Date(2026, 9, 1));
  assert.equal(oct.openingBalance, 0);
  assert.equal(oct.totalIncome, 16367.11);
  assert.equal(oct.totalExpenses, 17116.85);
  assert.equal(oct.monthlyNet, -749.74);
  assert.equal(oct.balance, -749.74);

  // Novembro 2026: Saldo anterior deve ser exatamente -749.74 (não 49989.49)
  const nov = calculateTransactionMonthSummary(userTxs, new Date(2026, 10, 1));
  assert.equal(nov.openingBalance, -749.74);
  assert.equal(nov.totalIncome, 2400.00);
  assert.equal(nov.totalExpenses, 1933.92);
  assert.equal(nov.monthlyNet, 466.08);
  assert.equal(nov.balance, -283.66);

  // Dezembro 2026: Deve puxar o saldo de Novembro (-283.66), não o resultado bruto (+466.08)
  const dec = calculateTransactionMonthSummary(userTxs, new Date(2026, 11, 1));
  assert.equal(dec.openingBalance, -283.66);
  assert.equal(dec.totalIncome, 0);
  assert.equal(dec.totalExpenses, 0);
  assert.equal(dec.monthlyNet, 0);
  assert.equal(dec.balance, -283.66);

  // Janeiro 2027: Continua propagando o saldo de Dezembro (-283.66)
  const jan = calculateTransactionMonthSummary(userTxs, new Date(2027, 0, 1));
  assert.equal(jan.openingBalance, -283.66);
  assert.equal(jan.balance, -283.66);
});

test('December 2025 empty and January 2026 starts with 0 opening balance and carries deficit to February 2026', () => {
  const janTxs = [
    entry('2026-01-05', 'income', 18793.59, 'completed', 'Receitas diversas'),
    entry('2026-01-10', 'expense', 20957.92, 'completed', 'Despesas diversas'),
  ];

  // Dezembro 2025: tudo zerado
  const dec25 = calculateTransactionMonthSummary(janTxs, new Date(2025, 11, 1));
  assert.equal(dec25.openingBalance, 0);
  assert.equal(dec25.totalIncome, 0);
  assert.equal(dec25.totalExpenses, 0);
  assert.equal(dec25.monthlyNet, 0);
  assert.equal(dec25.balance, 0);

  // Janeiro 2026: saldo anterior é 0.00 (vindo de dez/2025 zerado)
  const jan26 = calculateTransactionMonthSummary(janTxs, new Date(2026, 0, 1));
  assert.equal(jan26.openingBalance, 0);
  assert.equal(jan26.totalIncome, 18793.59);
  assert.equal(jan26.totalExpenses, 20957.92);
  assert.equal(jan26.monthlyNet, -2164.33);
  assert.equal(jan26.balance, -2164.33);

  // Fevereiro 2026: saldo anterior herda o saldo final de janeiro (-2164.33)
  const feb26 = calculateTransactionMonthSummary(janTxs, new Date(2026, 1, 1));
  assert.equal(feb26.openingBalance, -2164.33);
  assert.equal(feb26.totalIncome, 0);
  assert.equal(feb26.totalExpenses, 0);
  assert.equal(feb26.monthlyNet, 0);
  assert.equal(feb26.balance, -2164.33);
});
