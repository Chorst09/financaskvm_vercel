import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  analyzeComparison,
  comparisonCsv,
  entryMonth,
  type ComparisonEntry,
} from "./planned-vs-actual";

const entry = (overrides: Partial<ComparisonEntry> = {}): ComparisonEntry => ({
  id: "entry",
  description: "Lançamento",
  category: "Moradia",
  date: "2026-10-01T00:00:00.000Z",
  type: "expense",
  amount: 100,
  status: "completed",
  ...overrides,
});

test("keeps forecast competency at UTC midnight in the correct calendar month", () => {
  assert.equal(entryMonth(entry().date), "2026-10");
  const result = analyzeComparison([entry()], [], ["2026-09", "2026-10"]);
  assert.equal(result.monthly[0].forecastedExpense, 0);
  assert.equal(result.monthly[1].forecastedExpense, 100);
});

test("separates income and expenses with the same category and normalizes category names", () => {
  const result = analyzeComparison(
    [entry(), entry({ type: "income", amount: 500 })],
    [entry({ category: { name: " moradia " }, amount: -120 })],
    ["2026-10"],
  );
  assert.equal(result.rows.length, 2);
  assert.equal(result.forecastedIncome, 500);
  assert.equal(result.forecastedExpense, 100);
  assert.equal(result.realizedExpense, 120);
  assert.equal(
    result.rows.find((row) => row.type === "expense")?.variance,
    -20,
  );
});

test("counts completed and legacy paid as realized; separates pending and excludes cancelled", () => {
  const result = analyzeComparison(
    [],
    [
      entry({ status: "completed", amount: 40 }),
      entry({ status: "paid", amount: 60 }),
      entry({ status: "pending", amount: 25 }),
      entry({ status: "cancelled", amount: 999 }),
    ],
    ["2026-10"],
  );
  assert.equal(result.realizedExpense, 100);
  assert.equal(result.pendingExpense, 25);
  assert.equal(result.settledCount, 2);
  assert.equal(result.rows[0].transactions.length, 3);
});

test("uses favorable deviation signs for both income and expenses", () => {
  const result = analyzeComparison(
    [entry(), entry({ type: "income" })],
    [entry({ amount: 80 }), entry({ type: "income", amount: 120 })],
    ["2026-10"],
  );
  assert.ok(
    result.rows.every(
      (row) => row.variance === 20 && row.status === "on-track",
    ),
  );
  assert.equal(result.realizedBalance - result.forecastedBalance, 40);
});

test("does not invent percentages for unplanned expenses or pending-only categories", () => {
  const result = analyzeComparison(
    [],
    [entry(), entry({ category: "Saúde", status: "pending", amount: 30 })],
    ["2026-10"],
  );
  assert.equal(result.unplannedExpense, 100);
  assert.equal(
    result.rows.find((row) => row.category === "Moradia")?.status,
    "unplanned",
  );
  assert.equal(
    result.rows.find((row) => row.category === "Saúde")?.status,
    "on-track",
  );
  assert.ok(result.rows.every((row) => row.execution === null));
});

test("aggregates multiple months and excludes records outside the selected range or invalid values", () => {
  const result = analyzeComparison(
    [entry(), entry({ date: "2026-09-01", amount: 200 })],
    [
      entry({ amount: 70 }),
      entry({ date: "2026-09-30", amount: 180 }),
      entry({ date: "2026-08-31", amount: 999 }),
      entry({ date: "invalid", amount: 999 }),
      entry({ amount: Number.NaN }),
      entry({ amount: Number.POSITIVE_INFINITY }),
    ],
    ["2026-09", "2026-10"],
  );
  assert.equal(result.forecastedExpense, 300);
  assert.equal(result.realizedExpense, 250);
  assert.equal(result.rows[0].variance, 50);
  assert.deepEqual(
    result.monthly.map((row) => row.realizedBalance),
    [-180, -70],
  );
});

test("handles empty periods and missing categories", () => {
  const empty = analyzeComparison([], [], ["2026-10"]);
  assert.equal(empty.realizedBalance, 0);
  assert.deepEqual(empty.rows, []);
  assert.equal(
    analyzeComparison([], [entry({ category: null })], ["2026-10"]).rows[0]
      .category,
    "Sem categoria",
  );
});

test("exports Brazilian CSV with quoted categories, BOM, and formula protection", () => {
  const result = analyzeComparison(
    [],
    [entry({ category: '=HYPERLINK("example")', amount: 120.5 })],
    ["2026-10"],
  );
  const csv = comparisonCsv(result.rows);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.ok(csv.includes('"\'=HYPERLINK(""example"")"'));
  assert.ok(csv.includes('"120,50"'));
  assert.ok(
    csv.includes('"-120,50"'),
    "Negative deviations remain numeric in spreadsheets",
  );
  assert.equal(csv.split("\r\n").length, 2);
});
