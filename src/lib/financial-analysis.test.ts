import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  accountActivity,
  dailyCashFlow,
  financialPerformance,
  transactionsCsv,
  type FinancialTransaction,
} from "./financial-analysis";
const entry = (
  data: Partial<FinancialTransaction> = {},
): FinancialTransaction => ({
  id: "t",
  description: "Teste",
  date: "2026-10-01T00:00:00Z",
  category: "Casa",
  type: "expense",
  status: "completed",
  amount: 100,
  ...data,
});

test("analytics does not fabricate accuracy, savings rate or change when there is no comparison base", () => {
  const result = financialPerformance([], [], ["2026-10"], ["2026-09"]);
  assert.equal(result.accuracy, null);
  assert.equal(result.expenseChange, null);
  assert.equal(result.savingsRate, null);
  assert.equal(result.averageExpense, null);
  assert.equal(result.alerts.length, 0);
});
test("performance uses the selected period, previous period and actual expense transactions only", () => {
  const result = financialPerformance(
    [entry({ amount: 200 })],
    [
      entry(),
      entry({ amount: 500, type: "income" }),
      entry({ amount: 300, status: "pending" }),
      entry({ amount: 1000, status: "cancelled" }),
      entry({ amount: 200, date: "2026-09-01" }),
    ],
    ["2026-10"],
    ["2026-09"],
  );
  assert.equal(result.savingsRate, 80);
  assert.equal(result.expenseChange, -50);
  assert.equal(result.accuracy, 50);
  assert.equal(result.averageExpense, 100);
  assert.equal(result.balanceWithPending, 100);
  assert.equal(result.expenseCount, 1);
});
test("daily activity uses transaction type regardless of stored amount sign and supports leap years", () => {
  const rows = dailyCashFlow(
    [
      entry({ date: "2024-02-01", type: "income", amount: 500 }),
      entry({ date: "2024-02-29", amount: 80 }),
      entry({ date: "2024-02-29", amount: -20 }),
      entry({ date: "2024-02-29", amount: 900, status: "pending" }),
    ],
    "2024-02",
  );
  assert.equal(rows.length, 29);
  assert.equal(rows[0].balance, 500);
  assert.equal(rows[28].balance, 400);
  assert.equal(rows[28].expense, 100);
});
test("account activity keeps current bank balance separate from monthly cash flow", () => {
  const [account] = accountActivity(
    [{ id: "bank", bankName: "Banco", balance: -50, accountLimit: 500 }],
    [
      entry({ bankAccountId: "bank", amount: 100 }),
      entry({ bankAccountId: "bank", type: "income", amount: 300 }),
      entry({ bankAccountId: "bank", status: "pending", amount: 20 }),
      entry({ bankAccountId: "other", amount: 999 }),
    ],
    "2026-10",
  );
  assert.equal(account.balance, -50);
  assert.equal(account.net, 200);
  assert.equal(account.limitUsed, 50);
  assert.equal(account.pending, -20);
});
test("CSV preserves signed numeric amounts and protects user-entered spreadsheet formulas", () => {
  const csv = transactionsCsv([
    entry({
      description: "=SUM(1)",
      category: { name: "Casa; aluguel" },
      amount: 120.5,
    }),
  ]);
  assert.ok(csv.includes('"\'=SUM(1)"'));
  assert.ok(csv.includes('"Casa; aluguel"'));
  assert.ok(csv.includes('"-120,50"'));
  assert.ok(csv.startsWith("\uFEFF"));
});
