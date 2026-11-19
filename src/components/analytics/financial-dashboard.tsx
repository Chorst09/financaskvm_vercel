"use client";

import * as React from "react";
import Link from "next/link";
import { addMonths, format, startOfMonth, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  PiggyBank,
  RefreshCw,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useTransactions } from "@/hooks/useTransactions";
import { useForecasts } from "@/hooks/useForecasts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ZenV2ModuleHeader } from "@/components/v2/zen-v2-module-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlannedActualCharts, type ChartMetric } from "./planned-actual-charts";
import { FinancialCashFlowChart } from "./financial-cash-flow-chart";
import {
  FinancialOverview,
  FinancialReports,
  FinancialTransactions,
} from "./financial-dashboard-sections";
import { MonthlyAccounts, MonthlyGoals } from "./monthly-resources";
import { AIFinancialInsights } from "./ai-financial-insights";
import {
  analyzeComparison,
  comparisonCsv,
  currency,
  entryMonth,
} from "@/lib/planned-vs-actual";
import {
  dailyCashFlow,
  financialPerformance,
  type FinancialTransaction,
} from "@/lib/financial-analysis";
import { cn } from "@/lib/utils";
import {
  downloadCsv,
  monthName,
  percentage,
} from "./financial-dashboard-utils";

const keys = (end: Date, count: number) =>
  Array.from({ length: count }, (_, i) =>
    format(subMonths(end, count - i - 1), "yyyy-MM"),
  );

export function FinancialDashboard({
  mode,
}: {
  mode: "analytics" | "monthly";
}) {
  const monthly = mode === "monthly";
  const [month, setMonth] = React.useState<Date | null>(null);
  const [length, setLength] = React.useState("1");
  const [tab, setTab] = React.useState("overview");
  const [metric, setMetric] = React.useState<ChartMetric>("Expense");
  const [category, setCategory] = React.useState("");
  const [refreshing, setRefreshing] = React.useState(false);
  const [refreshError, setRefreshError] = React.useState("");
  const {
    transactions,
    loading: transactionsLoading,
    error,
    refetch,
  } = useTransactions();
  const {
    forecastItems,
    loading: forecastsLoading,
    syncFromDatabase,
  } = useForecasts();
  React.useEffect(() => setMonth(startOfMonth(new Date())), []);
  const count = monthly ? 1 : Number(length);
  const months = React.useMemo(
    () => (month ? keys(month, count) : []),
    [month, count],
  );
  const previousMonths = React.useMemo(
    () => (month ? keys(subMonths(month, count), count) : []),
    [month, count],
  );
  const performance = React.useMemo(
    () =>
      financialPerformance(forecastItems, transactions, months, previousMonths),
    [forecastItems, transactions, months, previousMonths],
  );
  const { analysis, previous, rankedExpenses } = performance;
  const history = React.useMemo(
    () =>
      analyzeComparison(
        forecastItems,
        transactions,
        month ? keys(month, Math.max(6, count)) : [],
      ),
    [forecastItems, transactions, month, count],
  );
  const selectedMonth = month ? format(month, "yyyy-MM") : "";
  const daily = React.useMemo(
    () => dailyCashFlow(transactions, selectedMonth),
    [transactions, selectedMonth],
  );
  const periodLabel = month
    ? count === 1
      ? format(month, "MMMM yyyy", { locale: ptBR })
      : `${monthName(months[0])} — ${monthName(months[months.length - 1])}`
    : "Carregando período";
  const periodTransactions: FinancialTransaction[] = React.useMemo(
    () =>
      transactions.filter(
        (item) =>
          months.includes(entryMonth(item.date)) &&
          ["paid", "completed", "pending"].includes(item.status) &&
          Number.isFinite(Number(item.amount)),
      ),
    [transactions, months],
  );
  const loading = !month || transactionsLoading || forecastsLoading;
  const title = monthly ? "Análise Mensal" : "Analytics Financeiro";
  const refresh = async () => {
    setRefreshing(true);
    setRefreshError("");
    try {
      await Promise.all([refetch(), syncFromDatabase()]);
    } catch {
      setRefreshError("Não foi possível atualizar os dados. Tente novamente.");
    } finally {
      setRefreshing(false);
    }
  };
  const showCategory = (name: string) => {
    setCategory(name);
    setTab("transactions");
  };

  return (
    <div
      className="mx-auto w-full max-w-[1600px] space-y-6 p-4 pb-12 md:p-6 lg:p-8"
      aria-busy={loading}
    >
      <ZenV2ModuleHeader
        title={title}
        subtitle={
          monthly
            ? "Entenda o resultado do mês, acompanhe o fluxo de caixa e confira suas contas e reservas."
            : "Encontre padrões, compare períodos e tome decisões inteligentes com gráficos 3D modernos."
        }
        icon={BarChart3}
        iconColor="cyan"
        badge="Inteligência Financeira"
      >
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={refresh}
            disabled={loading || refreshing}
            className="gap-2 rounded-xl border-white/10 bg-slate-900/60 text-slate-200 hover:bg-slate-800 hover:text-white backdrop-blur-md"
          >
            <RefreshCw
              className={cn("h-4 w-4", refreshing && "animate-spin")}
            />
            Atualizar
          </Button>
          <Button
            onClick={() =>
              downloadCsv(
                comparisonCsv(analysis.rows),
                `${mode}-categorias-${months[0]}-a-${selectedMonth}.csv`,
              )
            }
            disabled={loading || analysis.rows.length === 0}
            className="gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold shadow-[0_0_15px_rgba(6,182,212,0.4)]"
          >
            <Download className="h-4 w-4 stroke-[2.5]" />
            Exportar categorias
          </Button>
        </div>
      </ZenV2ModuleHeader>
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-[#07131D]/80 backdrop-blur-xl p-3 sm:flex-row sm:items-center shadow-md">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Mês anterior"
            disabled={!month}
            onClick={() => setMonth(subMonths(month!, 1))}
            className="rounded-xl text-slate-300 hover:text-white hover:bg-white/10"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span
            className="text-center text-sm font-bold capitalize text-white px-2"
            aria-live="polite"
          >
            {periodLabel}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Próximo mês"
            disabled={!month}
            onClick={() => setMonth(addMonths(month!, 1))}
            className="rounded-xl text-slate-300 hover:text-white hover:bg-white/10"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setMonth(startOfMonth(new Date()))}
            className="rounded-xl border-emerald-500/30 bg-emerald-500/10 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20"
          >
            Mês atual
          </Button>
          {!monthly && (
            <Select value={length} onValueChange={setLength}>
              <SelectTrigger className="w-44 rounded-xl border-white/10 bg-slate-950/60 text-slate-200" aria-label="Período de análise">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-white/10 bg-[#07131D] text-white">
                <SelectItem value="1">Mensal</SelectItem>
                <SelectItem value="3">Últimos 3 meses</SelectItem>
                <SelectItem value="6">Últimos 6 meses</SelectItem>
                <SelectItem value="12">Últimos 12 meses</SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>
      </div>
      {(error || refreshError) && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          {error || refreshError} Os dados podem estar incompletos. Use
          Atualizar para tentar novamente.
        </div>
      )}
      {loading ? (
        <div
          role="status"
          className="flex min-h-80 items-center justify-center gap-3 text-muted-foreground"
        >
          <Loader2 className="h-5 w-5 animate-spin" />
          Carregando análise financeira…
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Receitas realizadas",
                value: currency(analysis.realizedIncome),
                detail: `Previsto: ${currency(analysis.forecastedIncome)}`,
                foot: `A receber: ${currency(analysis.pendingIncome)}`,
                icon: ArrowDownLeft,
                color: "bg-teal-500/10 text-teal-600 dark:text-teal-300",
              },
              {
                label: "Despesas realizadas",
                value: currency(analysis.realizedExpense),
                detail: `Previsto: ${currency(analysis.forecastedExpense)}`,
                foot:
                  performance.expenseChange === null
                    ? "Sem base no período anterior"
                    : `${performance.expenseChange > 0 ? "+" : ""}${performance.expenseChange.toFixed(1)}% vs. período anterior`,
                icon: ArrowUpRight,
                color: "bg-rose-500/10 text-rose-600 dark:text-rose-300",
              },
              {
                label: "Resultado do período",
                value: currency(analysis.realizedBalance),
                detail: "Receitas realizadas − despesas realizadas",
                foot:
                  previous.settledCount > 0
                    ? `Variação: ${currency(analysis.realizedBalance - previous.realizedBalance)}`
                    : "Sem realizados no período anterior",
                icon: Wallet,
                color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300",
              },
              {
                label: "Taxa de economia",
                value: percentage(performance.savingsRate),
                detail:
                  performance.savingsRate === null
                    ? "Sem receita realizada para calcular"
                    : "Resultado ÷ receitas realizadas",
                foot: `${analysis.settledCount} transações realizadas`,
                icon: PiggyBank,
                color: "bg-amber-500/10 text-amber-600 dark:text-amber-300",
              },
            ].map((item) => (
              <Card key={item.label}>
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-muted-foreground">
                      {item.label}
                    </span>
                    <div className={cn("rounded-xl p-2", item.color)}>
                      <item.icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div>
                    <p className="text-2xl font-bold tabular-nums tracking-tight">
                      {item.value}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                  <p className="border-t pt-3 text-xs text-muted-foreground">
                    {item.foot}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-indigo-500/20 bg-indigo-500/[0.03]">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="h-5 w-5 text-indigo-500" />
                Resumo executivo
              </CardTitle>
              <CardDescription>
                {analysis.settledCount > 0
                  ? `Leitura dos resultados de ${periodLabel}.`
                  : "Aguardando lançamentos realizados para avaliar o período."}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5 md:grid-cols-3">
              <div className="space-y-2">
                <p className="text-sm font-semibold">
                  Resultado e planejamento
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {analysis.settledCount === 0 ? (
                    "Ainda não há transações concluídas neste período. As previsões são planos e não entram como valores realizados."
                  ) : (
                    <>
                      O resultado é{" "}
                      <strong className="text-foreground">
                        {currency(analysis.realizedBalance)}
                      </strong>
                      .{" "}
                      {analysis.forecastedExpense > 0
                        ? `Foram utilizados ${((analysis.realizedExpense / analysis.forecastedExpense) * 100).toFixed(1)}% do orçamento de despesas.`
                        : "Cadastre previsões de despesas para medir a execução do orçamento."}
                    </>
                  )}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold">Concentração dos gastos</p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {rankedExpenses.length > 0 ? (
                    <>
                      <strong className="text-foreground">
                        {rankedExpenses[0].category}
                      </strong>{" "}
                      lidera os gastos com{" "}
                      {currency(rankedExpenses[0].realized)}. As{" "}
                      {Math.min(3, rankedExpenses.length)} maiores categorias
                      representam {percentage(performance.topShare)} das
                      despesas.
                    </>
                  ) : (
                    "Sem despesas realizadas no período para identificar concentração de gastos."
                  )}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold">Compromissos pendentes</p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Há {currency(analysis.pendingExpense)} a pagar e{" "}
                  {currency(analysis.pendingIncome)} a receber. O resultado do
                  período, se essas pendências forem concluídas, será{" "}
                  {currency(performance.balanceWithPending)}. Este valor não é o
                  saldo bancário.
                </p>
              </div>
            </CardContent>
          </Card>

          <Tabs value={tab} onValueChange={setTab} className="space-y-5">
            <div className="overflow-x-auto pb-1">
              <TabsList className="inline-flex h-auto min-w-max gap-1 p-1">
                <TabsTrigger value="overview">Visão geral</TabsTrigger>
                <TabsTrigger value="charts">Gráficos</TabsTrigger>
                <TabsTrigger value="reports">Relatórios</TabsTrigger>
                <TabsTrigger value="transactions">Movimentações</TabsTrigger>
                {monthly ? (
                  <>
                    <TabsTrigger value="accounts">Contas</TabsTrigger>
                    <TabsTrigger value="goals">Metas</TabsTrigger>
                  </>
                ) : (
                  <TabsTrigger value="intelligence">
                    Insights com IA
                  </TabsTrigger>
                )}
              </TabsList>
            </div>
            <TabsContent value="overview" className="space-y-6">
              {analysis.rows.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
                    <h2 className="text-lg font-semibold">
                      Nenhum lançamento neste período
                    </h2>
                    <p className="max-w-md text-sm text-muted-foreground">
                      Escolha outro mês ou cadastre transações e previsões para
                      começar sua análise.
                    </p>
                    <div className="flex gap-2">
                      <Button asChild>
                        <Link href="/transactions">Ver transações</Link>
                      </Button>
                      <Button variant="outline" asChild>
                        <Link href="/forecasts">Criar previsões</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <>
                  <FinancialOverview
                    performance={performance}
                    onCategoryClick={showCategory}
                  />
                  <FinancialCashFlowChart
                    data={daily}
                    monthLabel={
                      month ? format(month, "MMMM yyyy", { locale: ptBR }) : ""
                    }
                  />
                  {count > 1 && (
                    <p className="text-xs text-muted-foreground">
                      O pulso de caixa detalha o último mês do período. Os
                      indicadores e o resumo abrangem o período completo.
                    </p>
                  )}
                </>
              )}
            </TabsContent>
            <TabsContent value="charts" className="space-y-4">
              <p className="text-xs text-muted-foreground">
                A evolução inclui pelo menos 6 meses de contexto. Categorias e
                distribuição usam o período selecionado.
              </p>
              <PlannedActualCharts
                analysis={{ ...analysis, monthly: history.monthly }}
                metric={metric}
                onMetricChange={setMetric}
              />
            </TabsContent>
            <TabsContent value="reports">
              <FinancialReports performance={performance} history={history} />
            </TabsContent>
            <TabsContent value="transactions">
              <FinancialTransactions
                key={months.join(",")}
                transactions={periodTransactions}
                initialCategory={category}
                filename={`${mode}-lancamentos-${months[0]}-a-${selectedMonth}.csv`}
              />
            </TabsContent>
            {monthly ? (
              <>
                <TabsContent value="accounts">
                  {tab === "accounts" && (
                    <MonthlyAccounts
                      transactions={transactions}
                      month={selectedMonth}
                    />
                  )}
                </TabsContent>
                <TabsContent value="goals">
                  {tab === "goals" && <MonthlyGoals month={selectedMonth} />}
                </TabsContent>
              </>
            ) : (
              <TabsContent value="intelligence">
                <p className="mb-4 text-xs text-muted-foreground">
                  A análise com IA considera o último mês selecionado:{" "}
                  {monthName(selectedMonth)}.
                </p>
                {tab === "intelligence" && month && (
                  <AIFinancialInsights key={selectedMonth} month={month} />
                )}
              </TabsContent>
            )}
          </Tabs>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Realizado considera transações concluídas ou pagas. Pendentes são
            apresentados separadamente; canceladas são excluídas. Resultados de
            períodos em andamento são parciais. O botão superior exporta
            categorias; na aba Movimentações é possível exportar os lançamentos
            filtrados.
          </p>
        </>
      )}
    </div>
  );
}
