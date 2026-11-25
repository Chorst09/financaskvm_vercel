/** Pure analysis functions shared by the comparison dashboard and its tests. */
export interface ComparisonEntry {
  id: string;
  description: string;
  date: string;
  amount: number;
  type: "income" | "expense";
  category?: string | { name: string } | null;
  status?: string;
}

export type ComparisonStatus = "unplanned" | "attention" | "on-track";

export interface CategoryComparison {
  key: string;
  category: string;
  type: "income" | "expense";
  forecasted: number;
  realized: number;
  pending: number;
  /** Positive always means a favorable deviation, including for income. */
  variance: number;
  execution: number | null;
  status: ComparisonStatus;
  forecasts: ComparisonEntry[];
  transactions: ComparisonEntry[];
}

export const currency = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Financial dates represent calendar dates/months. Keep the stored calendar
// portion so UTC midnight cannot move a forecast into the previous month.
export function entryMonth(date: string): string {
  const match = /^(\d{4})-(0[1-9]|1[0-2])-\d{2}(?:T|$)/.exec(date);
  return match && Number.isFinite(Date.parse(date))
    ? `${match[1]}-${match[2]}`
    : "";
}

export function categoryName(category: ComparisonEntry["category"]): string {
  return (
    (typeof category === "string" ? category : category?.name)?.trim() ||
    "Sem categoria"
  );
}

export function analyzeComparison(
  forecasts: ComparisonEntry[],
  transactions: ComparisonEntry[],
  months: string[],
) {
  const selectedMonths = new Set(months);
  const categories = new Map<string, CategoryComparison>();
  const monthly = months.map((month) => ({
    month,
    forecastedIncome: 0,
    realizedIncome: 0,
    forecastedExpense: 0,
    realizedExpense: 0,
    forecastedBalance: 0,
    realizedBalance: 0,
  }));
  const monthlyMap = new Map(monthly.map((item) => [item.month, item]));

  const process = (item: ComparisonEntry, isForecast: boolean) => {
    const month = entryMonth(item.date);
    const amount = Math.abs(Number(item.amount));
    if (
      !selectedMonths.has(month) ||
      !Number.isFinite(amount) ||
      !["income", "expense"].includes(item.type)
    )
      return;
    // Only settled transactions are actuals. Legacy "paid" is supported.
    if (
      !isForecast &&
      !["completed", "paid", "pending"].includes(item.status || "")
    )
      return;
    const category = categoryName(item.category);
    const key = `${item.type}:${category.toLocaleLowerCase("pt-BR")}`;
    if (!categories.has(key))
      categories.set(key, {
        key,
        category,
        type: item.type,
        forecasted: 0,
        realized: 0,
        pending: 0,
        variance: 0,
        execution: null,
        status: "on-track",
        forecasts: [],
        transactions: [],
      });
    const row = categories.get(key)!;
    const bucket = monthlyMap.get(month)!;
    if (isForecast) {
      row.forecasted += amount;
      row.forecasts.push(item);
      if (item.type === "income") bucket.forecastedIncome += amount;
      else bucket.forecastedExpense += amount;
    } else {
      row.transactions.push(item);
      if (item.status === "pending") row.pending += amount;
      else {
        row.realized += amount;
        if (item.type === "income") bucket.realizedIncome += amount;
        else bucket.realizedExpense += amount;
      }
    }
  };
  forecasts.forEach((item) => process(item, true));
  transactions.forEach((item) => process(item, false));
  const roundCents = (value: number) => Math.round(value * 100) / 100;
  const rows = Array.from(categories.values())
    .map((row) => {
      row.forecasted = roundCents(row.forecasted);
      row.realized = roundCents(row.realized);
      row.pending = roundCents(row.pending);
      row.variance = roundCents(
        row.type === "income"
          ? row.realized - row.forecasted
          : row.forecasted - row.realized,
      );
      row.execution =
        row.forecasted > 0 ? (row.realized / row.forecasted) * 100 : null;
      row.status =
        row.forecasted === 0 && row.realized > 0
          ? "unplanned"
          : row.variance < -0.005
            ? "attention"
            : "on-track";
      return row;
    })
    .sort(
      (a, b) =>
        Math.abs(b.variance) - Math.abs(a.variance) ||
        a.category.localeCompare(b.category, "pt-BR"),
    );
  monthly.forEach((item) => {
    item.forecastedIncome = roundCents(item.forecastedIncome);
    item.realizedIncome = roundCents(item.realizedIncome);
    item.forecastedExpense = roundCents(item.forecastedExpense);
    item.realizedExpense = roundCents(item.realizedExpense);
    item.forecastedBalance = roundCents(item.forecastedIncome - item.forecastedExpense);
    item.realizedBalance = roundCents(item.realizedIncome - item.realizedExpense);
  });
  const total = (
    type: "income" | "expense",
    field: "forecasted" | "realized" | "pending",
  ) =>
    rows
      .filter((row) => row.type === type)
      .reduce((sum, row) => sum + row[field], 0);
  const forecastedIncome = total("income", "forecasted");
  const realizedIncome = total("income", "realized");
  const forecastedExpense = total("expense", "forecasted");
  const realizedExpense = total("expense", "realized");
  return {
    rows,
    monthly,
    forecastedIncome,
    realizedIncome,
    forecastedExpense,
    realizedExpense,
    forecastedBalance: forecastedIncome - forecastedExpense,
    realizedBalance: realizedIncome - realizedExpense,
    pendingIncome: total("income", "pending"),
    pendingExpense: total("expense", "pending"),
    unplannedExpense: rows
      .filter((row) => row.type === "expense" && row.forecasted === 0)
      .reduce((sum, row) => sum + row.realized, 0),
    settledCount: rows.reduce(
      (sum, row) =>
        sum +
        row.transactions.filter((item) => item.status !== "pending").length,
      0,
    ),
  };
}

export function comparisonCsv(rows: CategoryComparison[]): string {
  // Prevent spreadsheet formula execution in user-supplied category names.
  const safeCategory = (value: string) =>
    /^[\s]*[=+@-]/.test(value) ? `'${value}` : value;
  const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const number = (value: number) => value.toFixed(2).replace(".", ",");
  return (
    "\uFEFF" +
    [
      [
        "Categoria",
        "Tipo",
        "Previsto",
        "Realizado",
        "Pendente",
        "Desvio favorável",
        "Execução (%)",
      ],
      ...rows.map((row) => [
        safeCategory(row.category),
        row.type === "income" ? "Receita" : "Despesa",
        number(row.forecasted),
        number(row.realized),
        number(row.pending),
        number(row.variance),
        row.execution === null ? "" : number(row.execution),
      ]),
    ]
      .map((row) => row.map(cell).join(";"))
      .join("\r\n")
  );
}
