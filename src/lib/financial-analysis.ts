import {
  analyzeComparison,
  categoryName,
  entryMonth,
  type ComparisonEntry,
} from "./planned-vs-actual";

export interface FinancialTransaction extends ComparisonEntry {
  bankAccountId?: string;
}
export const isSettled = (entry: ComparisonEntry) =>
  entry.status === "completed" || entry.status === "paid";
export const signedAmount = (entry: ComparisonEntry) =>
  (entry.type === "expense" ? -1 : 1) * Math.abs(Number(entry.amount));

export function financialPerformance(
  forecasts: ComparisonEntry[],
  transactions: FinancialTransaction[],
  months: string[],
  previousMonths: string[],
) {
  const analysis = analyzeComparison(forecasts, transactions, months);
  const previous = analyzeComparison(forecasts, transactions, previousMonths);
  const settled = transactions.filter(
    (item) =>
      months.includes(entryMonth(item.date)) &&
      isSettled(item) &&
      Number.isFinite(Number(item.amount)),
  );
  const expenses = settled.filter((item) => item.type === "expense");
  const rankedExpenses = analysis.rows
    .filter((row) => row.type === "expense" && row.realized > 0)
    .sort((a, b) => b.realized - a.realized);
  const alerts: {
    title: string;
    description: string;
    severity: "warning" | "info";
  }[] = [];
  if (analysis.realizedBalance < 0)
    alerts.push({
      title: "Despesas maiores que receitas",
      description: `O resultado realizado do período é negativo. Revise as categorias de maior consumo.`,
      severity: "warning",
    });
  const overruns = rankedExpenses.filter(
    (row) => row.forecasted > 0 && row.variance < -0.005,
  );
  if (overruns.length)
    alerts.push({
      title: `${overruns.length} ${overruns.length === 1 ? "categoria acima do orçamento" : "categorias acima do orçamento"}`,
      description: `O maior excesso entre as categorias planejadas está em ${[...overruns].sort((a, b) => a.variance - b.variance)[0].category}.`,
      severity: "warning",
    });
  if (analysis.unplannedExpense > 0)
    alerts.push({
      title: "Despesas sem previsão",
      description:
        "Há gastos em categorias sem orçamento. Inclua essas categorias no próximo planejamento.",
      severity: "warning",
    });
  if (analysis.pendingExpense > 0 || analysis.pendingIncome > 0)
    alerts.push({
      title: "Lançamentos aguardando conclusão",
      description:
        "Os valores pendentes estão separados do realizado. Confira os vencimentos antes de comprometer o saldo.",
      severity: "info",
    });
  const denominator = Math.max(
    analysis.forecastedExpense,
    analysis.realizedExpense,
  );
  return {
    analysis,
    previous,
    settled,
    rankedExpenses,
    alerts,
    savingsRate:
      analysis.realizedIncome > 0
        ? (analysis.realizedBalance / analysis.realizedIncome) * 100
        : null,
    expenseChange:
      previous.realizedExpense > 0
        ? ((analysis.realizedExpense - previous.realizedExpense) /
            previous.realizedExpense) *
          100
        : null,
    averageExpense:
      expenses.length > 0 ? analysis.realizedExpense / expenses.length : null,
    expenseCount: expenses.length,
    accuracy:
      denominator > 0 && analysis.forecastedExpense > 0 && expenses.length > 0
        ? (Math.min(analysis.forecastedExpense, analysis.realizedExpense) /
            denominator) *
          100
        : null,
    topShare:
      analysis.realizedExpense > 0
        ? (rankedExpenses
            .slice(0, 3)
            .reduce((sum, row) => sum + row.realized, 0) /
            analysis.realizedExpense) *
          100
        : null,
    balanceWithPending:
      analysis.realizedBalance +
      analysis.pendingIncome -
      analysis.pendingExpense,
  };
}

/** Accumulated activity, not the balance of the user's bank accounts. */
export function dailyCashFlow(
  transactions: FinancialTransaction[],
  month: string,
) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return [];
  const [year, monthNumber] = month.split("-").map(Number);
  const days = new Date(year, monthNumber, 0).getDate();
  const series = Array.from({ length: days }, (_, i) => ({
    day: String(i + 1).padStart(2, "0"),
    income: 0,
    expense: 0,
    balance: 0,
  }));
  transactions.forEach((item) => {
    if (
      !isSettled(item) ||
      entryMonth(item.date) !== month ||
      !Number.isFinite(Number(item.amount))
    )
      return;
    const index = Number(item.date.slice(8, 10)) - 1;
    if (!series[index]) return;
    if (item.type === "income")
      series[index].income += Math.abs(Number(item.amount));
    else if (item.type === "expense")
      series[index].expense += Math.abs(Number(item.amount));
  });
  let running = 0;
  return series.map((item) => {
    running += item.income - item.expense;
    return { ...item, balance: running };
  });
}

export function accountActivity(
  accounts: {
    id: string;
    bankName: string;
    balance: number;
    accountLimit?: number;
  }[],
  transactions: FinancialTransaction[],
  month: string,
) {
  return accounts.map((account) => {
    const items = transactions.filter(
      (item) =>
        item.bankAccountId === account.id &&
        entryMonth(item.date) === month &&
        Number.isFinite(Number(item.amount)),
    );
    const settled = items.filter(isSettled);
    return {
      ...account,
      income: settled
        .filter((item) => item.type === "income")
        .reduce((sum, item) => sum + Math.abs(Number(item.amount)), 0),
      expense: settled
        .filter((item) => item.type === "expense")
        .reduce((sum, item) => sum + Math.abs(Number(item.amount)), 0),
      net: settled.reduce((sum, item) => sum + signedAmount(item), 0),
      pending: items
        .filter((item) => item.status === "pending")
        .reduce((sum, item) => sum + signedAmount(item), 0),
      limitUsed: Math.max(0, -Number(account.balance)),
    };
  });
}

export function transactionsCsv(transactions: FinancialTransaction[]) {
  const text = (value: string) =>
    /^[\s]*[=+@-]/.test(value) ? `'${value}` : value;
  const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;
  return (
    "\uFEFF" +
    [
      ["Data", "Descrição", "Categoria", "Tipo", "Situação", "Valor (R$)"],
      ...transactions.map((item) => [
        item.date.slice(0, 10).split("-").reverse().join("/"),
        text(item.description),
        text(categoryName(item.category)),
        item.type === "income" ? "Receita" : "Despesa",
        item.status === "pending" ? "Pendente" : "Realizado",
        signedAmount(item).toFixed(2).replace(".", ","),
      ]),
    ]
      .map((row) => row.map(cell).join(";"))
      .join("\r\n")
  );
}
