"use client";

import * as React from "react";
import Link from "next/link";
import { addMonths, format, startOfMonth, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSearch,
  GitCompare,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Target,
  TriangleAlert,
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
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  PlannedActualCharts,
  type ChartMetric,
} from "@/components/analytics/planned-actual-charts";
import {
  analyzeComparison,
  comparisonCsv,
  currency,
  type CategoryComparison,
} from "@/lib/planned-vs-actual";
import { cn } from "@/lib/utils";

const statusLabels = {
  unplanned: "Sem previsão",
  attention: "Desvio desfavorável",
  "on-track": "Dentro do plano",
};
const monthKeys = (end: Date, count: number) =>
  Array.from({ length: count }, (_, index) =>
    format(subMonths(end, count - index - 1), "yyyy-MM"),
  );
const percent = (actual: number, planned: number) =>
  planned > 0 ? `${((actual / planned) * 100).toFixed(1)}%` : "Sem previsão";

function StatusBadge({ row }: { row: CategoryComparison }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "whitespace-nowrap font-normal",
        row.status === "attention"
          ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
          : row.status === "unplanned"
            ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
            : "border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300",
      )}
    >
      {statusLabels[row.status]}
    </Badge>
  );
}

export default function PlannedVsActualPage() {
  const [currentMonth, setCurrentMonth] = React.useState<Date | null>(null);
  const [periodLength, setPeriodLength] = React.useState("1");
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [sort, setSort] = React.useState("variance");
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const [metric, setMetric] = React.useState<ChartMetric>("Expense");
  const [isRefreshing, setIsRefreshing] = React.useState(false);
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
  React.useEffect(() => {
    setCurrentMonth(startOfMonth(new Date()));
  }, []);
  const months = React.useMemo(
    () => (currentMonth ? monthKeys(currentMonth, Number(periodLength)) : []),
    [currentMonth, periodLength],
  );
  const analysis = React.useMemo(
    () => analyzeComparison(forecastItems, transactions, months),
    [forecastItems, transactions, months],
  );
  const previous = React.useMemo(
    () =>
      analyzeComparison(
        forecastItems,
        transactions,
        currentMonth
          ? monthKeys(
              subMonths(currentMonth, Number(periodLength)),
              Number(periodLength),
            )
          : [],
      ),
    [forecastItems, transactions, currentMonth, periodLength],
  );
  const chartAnalysis = React.useMemo(
    () =>
      analyzeComparison(
        forecastItems,
        transactions,
        currentMonth
          ? monthKeys(currentMonth, Math.max(6, Number(periodLength)))
          : [],
      ),
    [forecastItems, transactions, currentMonth, periodLength],
  );
  // Trend includes context; category and distribution charts use exactly the selected period.
  const charts = { ...analysis, monthly: chartAnalysis.monthly };
  const visibleRows = React.useMemo(
    () =>
      analysis.rows
        .filter(
          (row) =>
            (typeFilter === "all" || row.type === typeFilter) &&
            (statusFilter === "all" || row.status === statusFilter) &&
            row.category
              .toLocaleLowerCase("pt-BR")
              .includes(search.trim().toLocaleLowerCase("pt-BR")),
        )
        .sort((a, b) =>
          sort === "category"
            ? a.category.localeCompare(b.category, "pt-BR")
            : sort === "realized"
              ? b.realized - a.realized
              : Math.abs(b.variance) - Math.abs(a.variance),
        ),
    [analysis.rows, typeFilter, statusFilter, search, sort],
  );
  const loading = !currentMonth || transactionsLoading || forecastsLoading;
  const expenseVariance = analysis.forecastedExpense - analysis.realizedExpense;
  const balanceVariance = analysis.realizedBalance - analysis.forecastedBalance;
  const overBudget = analysis.rows
    .filter((row) => row.type === "expense" && row.variance < -0.005)
    .sort((a, b) => a.variance - b.variance);
  const incomeGap = Math.max(
    0,
    analysis.forecastedIncome - analysis.realizedIncome,
  );
  const hasData = analysis.rows.length > 0;
  const periodLabel = currentMonth
    ? Number(periodLength) === 1
      ? format(currentMonth, "MMMM yyyy", { locale: ptBR })
      : `${format(subMonths(currentMonth, Number(periodLength) - 1), "MMM/yyyy", { locale: ptBR })} — ${format(currentMonth, "MMM/yyyy", { locale: ptBR })}`
    : "Carregando período";
  const hasFilters = search || typeFilter !== "all" || statusFilter !== "all";

  const refresh = async () => {
    setIsRefreshing(true);
    setRefreshError("");
    try {
      await Promise.all([refetch(), syncFromDatabase()]);
    } catch {
      setRefreshError("Não foi possível atualizar os dados. Tente novamente.");
    } finally {
      setIsRefreshing(false);
    }
  };
  const exportCsv = () => {
    const url = URL.createObjectURL(
      new Blob([comparisonCsv(visibleRows)], {
        type: "text/csv;charset=utf-8;",
      }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `previsto-realizado-${months[0]}-a-${months[months.length - 1]}.csv`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const clearFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setStatusFilter("all");
  };

  return (
    <div
      className="mx-auto w-full max-w-[1600px] space-y-6 p-4 pb-12 md:p-6 lg:p-8"
      aria-busy={loading}
    >
      <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-indigo-500/10 via-background to-teal-500/10 p-5 md:p-7">
        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-300">
              <GitCompare className="h-4 w-4" /> Inteligência financeira
            </div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Previsto vs. Realizado
            </h1>
            <p className="max-w-xl text-sm text-muted-foreground">
              Transforme seu planejamento em decisões. Acompanhe resultados,
              descubra desvios e entenda cada categoria.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={refresh}
              disabled={loading || isRefreshing}
              className="gap-2"
            >
              <RefreshCw
                className={cn("h-4 w-4", isRefreshing && "animate-spin")}
              />
              Atualizar
            </Button>
            <Button
              onClick={exportCsv}
              disabled={loading || visibleRows.length === 0}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Exportar CSV
            </Button>
          </div>
        </div>
      </section>

      <div className="flex flex-col justify-between gap-3 rounded-xl border bg-card p-3 sm:flex-row sm:items-center">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Mês anterior"
            disabled={!currentMonth}
            onClick={() => setCurrentMonth(subMonths(currentMonth!, 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span
            className="text-center text-sm font-semibold capitalize"
            aria-live="polite"
          >
            {periodLabel}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Próximo mês"
            disabled={!currentMonth}
            onClick={() => setCurrentMonth(addMonths(currentMonth!, 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentMonth(startOfMonth(new Date()))}
          >
            Mês atual
          </Button>
          <Select value={periodLength} onValueChange={setPeriodLength}>
            <SelectTrigger className="w-44" aria-label="Período de análise">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Mensal</SelectItem>
              <SelectItem value="3">Últimos 3 meses</SelectItem>
              <SelectItem value="6">Últimos 6 meses</SelectItem>
              <SelectItem value="12">Últimos 12 meses</SelectItem>
            </SelectContent>
          </Select>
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
          Carregando previsões e transações…
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: "Receitas realizadas",
                value: analysis.realizedIncome,
                planned: analysis.forecastedIncome,
                variance: analysis.realizedIncome - analysis.forecastedIncome,
                icon: ArrowDownLeft,
                color: "bg-teal-500/10 text-teal-600 dark:text-teal-300",
                detail: `${percent(analysis.realizedIncome, analysis.forecastedIncome)} da receita prevista`,
              },
              {
                title: "Despesas realizadas",
                value: analysis.realizedExpense,
                planned: analysis.forecastedExpense,
                variance: expenseVariance,
                icon: ArrowUpRight,
                color: "bg-rose-500/10 text-rose-600 dark:text-rose-300",
                detail: `${percent(analysis.realizedExpense, analysis.forecastedExpense)} do orçamento utilizado`,
              },
              {
                title: "Saldo do período",
                value: analysis.realizedBalance,
                planned: analysis.forecastedBalance,
                variance: balanceVariance,
                icon: Wallet,
                color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300",
                detail: "Receitas realizadas − despesas realizadas",
              },
            ].map((item) => (
              <Card key={item.title} className="overflow-hidden">
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-muted-foreground">
                      {item.title}
                    </span>
                    <div className={cn("rounded-xl p-2", item.color)}>
                      <item.icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div>
                    <p className="text-2xl font-bold tabular-nums tracking-tight">
                      {currency(item.value)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Previsto: {currency(item.planned)}
                    </p>
                  </div>
                  <div className="border-t pt-3">
                    <p
                      className={cn(
                        "text-sm font-semibold tabular-nums",
                        item.variance >= 0
                          ? "text-teal-700 dark:text-teal-300"
                          : "text-rose-700 dark:text-rose-300",
                      )}
                    >
                      {item.variance > 0 ? "+" : ""}
                      {currency(item.variance)}{" "}
                      <span className="text-xs font-normal">
                        de desvio favorável
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.detail.startsWith("Sem previsão")
                        ? "Sem previsão para este indicador"
                        : item.detail}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
            <Card>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">
                    Execução das despesas
                  </span>
                  <div className="rounded-xl bg-amber-500/10 p-2 text-amber-600 dark:text-amber-300">
                    <Target className="h-5 w-5" />
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums">
                    {analysis.forecastedExpense > 0
                      ? percent(
                          analysis.realizedExpense,
                          analysis.forecastedExpense,
                        )
                      : "—"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {analysis.forecastedExpense > 0
                      ? expenseVariance >= 0
                        ? `${currency(expenseVariance)} ainda disponíveis`
                        : `${currency(-expenseVariance)} acima do orçamento`
                      : "Cadastre previsões para acompanhar a execução"}
                  </p>
                </div>
                <div className="space-y-2 border-t pt-3">
                  <Progress
                    aria-label="Execução do orçamento de despesas"
                    value={
                      analysis.forecastedExpense > 0
                        ? Math.min(
                            100,
                            (analysis.realizedExpense /
                              analysis.forecastedExpense) *
                              100,
                          )
                        : 0
                    }
                    className="h-2"
                    indicatorClassName={
                      expenseVariance < 0 ? "bg-rose-500" : "bg-teal-500"
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {overBudget.length}{" "}
                    {overBudget.length === 1
                      ? "categoria acima do previsto"
                      : "categorias acima do previsto"}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {!hasData ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
                <FileSearch className="h-10 w-10 text-muted-foreground" />
                <h2 className="text-lg font-semibold">
                  Seu comparativo começa aqui
                </h2>
                <p className="max-w-md text-sm text-muted-foreground">
                  Não encontramos previsões ou transações neste período. Escolha
                  outro mês ou adicione seus primeiros lançamentos.
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                  <Button asChild>
                    <Link href="/forecasts">Criar previsões</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="/transactions">Ver transações</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card className="border-indigo-500/20 bg-indigo-500/[0.03]">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Sparkles className="h-5 w-5 text-indigo-500" />
                    Resumo do período
                  </CardTitle>
                  <CardDescription className="capitalize">
                    {periodLabel} · {analysis.settledCount} transações
                    realizadas
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-5 md:grid-cols-3">
                  <div className="space-y-2">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      <Wallet className="h-4 w-4 text-indigo-500" />
                      Resultado financeiro
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      O período apresenta{" "}
                      {analysis.realizedBalance >= 0
                        ? "saldo positivo"
                        : "saldo negativo"}{" "}
                      de{" "}
                      <strong className="text-foreground">
                        {currency(Math.abs(analysis.realizedBalance))}
                      </strong>
                      .{" "}
                      {previous.settledCount > 0
                        ? `O saldo variou ${currency(analysis.realizedBalance - previous.realizedBalance)} em relação ao período anterior de mesma duração.`
                        : "Ainda não há realizados no período anterior para comparar."}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      {overBudget.length > 0 ? (
                        <TriangleAlert className="h-4 w-4 text-amber-500" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-teal-500" />
                      )}
                      Pontos de atenção
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {overBudget.length > 0 ? (
                        <>
                          <strong className="text-foreground">
                            {overBudget[0].category}
                          </strong>{" "}
                          tem o maior excesso:{" "}
                          {currency(-overBudget[0].variance)} acima do
                          previsto.{" "}
                        </>
                      ) : (
                        "Nenhuma despesa realizada ultrapassou a previsão. "
                      )}
                      {analysis.unplannedExpense > 0
                        ? `${currency(analysis.unplannedExpense)} em despesas foram realizados em categorias sem previsão.`
                        : "Revise as previsões ao longo do período para manter o plano atualizado."}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      <Target className="h-4 w-4 text-teal-500" />
                      Próximos passos
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {incomeGap > 0
                        ? `Faltam ${currency(incomeGap)} para atingir as receitas previstas. `
                        : "As receitas realizadas já atingiram ou superaram a previsão. "}
                      Há {currency(analysis.pendingExpense)} em despesas
                      pendentes e {currency(analysis.pendingIncome)} em receitas
                      pendentes, excluídas do realizado.
                    </p>
                    <Link
                      href="/forecasts"
                      className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-300"
                    >
                      Revisar previsões <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <BarChart3 className="h-4 w-4 shrink-0" />
                <p>
                  A evolução mostra pelo menos 6 meses de contexto. Os demais
                  gráficos e indicadores usam o período selecionado.
                </p>
              </div>
              <PlannedActualCharts
                analysis={charts}
                metric={metric}
                onMetricChange={setMetric}
              />

              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-lg">
                        Raio X por categoria
                      </CardTitle>
                      <CardDescription className="mt-1">
                        Clique em uma categoria para conferir os lançamentos.
                        Desvio positivo representa um resultado favorável.
                      </CardDescription>
                    </div>
                    <Badge variant="secondary">
                      {visibleRows.length} de {analysis.rows.length} categorias
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Buscar categoria…"
                        aria-label="Buscar categoria"
                        className="pl-9"
                      />
                    </div>
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                      <SelectTrigger aria-label="Filtrar tipo">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Receitas e despesas</SelectItem>
                        <SelectItem value="expense">
                          Somente despesas
                        </SelectItem>
                        <SelectItem value="income">Somente receitas</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select
                      value={statusFilter}
                      onValueChange={setStatusFilter}
                    >
                      <SelectTrigger aria-label="Filtrar situação">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todas as situações</SelectItem>
                        <SelectItem value="attention">
                          Desvio desfavorável
                        </SelectItem>
                        <SelectItem value="unplanned">Sem previsão</SelectItem>
                        <SelectItem value="on-track">
                          Dentro do plano
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={sort} onValueChange={setSort}>
                      <SelectTrigger aria-label="Ordenar categorias">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="variance">
                          Maior desvio absoluto
                        </SelectItem>
                        <SelectItem value="realized">
                          Maior realizado
                        </SelectItem>
                        <SelectItem value="category">
                          Ordem alfabética
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {hasFilters && (
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span>
                        Os filtros se aplicam à tabela e à exportação CSV.
                      </span>
                      <Button variant="ghost" size="sm" onClick={clearFilters}>
                        Limpar filtros
                      </Button>
                    </div>
                  )}
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-52">Categoria</TableHead>
                        <TableHead className="text-right">Previsto</TableHead>
                        <TableHead className="text-right">Realizado</TableHead>
                        <TableHead className="text-right">Pendente</TableHead>
                        <TableHead className="text-right">
                          Desvio favorável
                        </TableHead>
                        <TableHead className="min-w-32">Execução</TableHead>
                        <TableHead>Situação</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleRows.length === 0 && (
                        <TableRow>
                          <TableCell
                            colSpan={7}
                            className="h-28 text-center text-muted-foreground"
                          >
                            Nenhuma categoria corresponde aos filtros.
                          </TableCell>
                        </TableRow>
                      )}
                      {visibleRows.map((row) => (
                        <React.Fragment key={row.key}>
                          <TableRow
                            className={cn(
                              expanded === row.key && "bg-muted/50",
                            )}
                          >
                            <TableCell>
                              <button
                                type="button"
                                className="flex w-full items-center gap-2 rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                aria-expanded={expanded === row.key}
                                aria-controls={`detail-${row.key}`}
                                onClick={() =>
                                  setExpanded(
                                    expanded === row.key ? null : row.key,
                                  )
                                }
                              >
                                <ChevronDown
                                  className={cn(
                                    "h-4 w-4 shrink-0 transition-transform",
                                    expanded === row.key && "rotate-180",
                                  )}
                                />
                                <span>
                                  <span className="block font-medium">
                                    {row.category}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {row.type === "income"
                                      ? "Receita"
                                      : "Despesa"}
                                  </span>
                                </span>
                              </button>
                            </TableCell>
                            <TableCell className="text-right tabular-nums whitespace-nowrap">
                              {currency(row.forecasted)}
                            </TableCell>
                            <TableCell className="text-right font-semibold tabular-nums whitespace-nowrap">
                              {currency(row.realized)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums whitespace-nowrap text-muted-foreground">
                              {currency(row.pending)}
                            </TableCell>
                            <TableCell
                              className={cn(
                                "text-right font-medium tabular-nums whitespace-nowrap",
                                row.variance < 0
                                  ? "text-rose-700 dark:text-rose-300"
                                  : row.variance > 0
                                    ? "text-teal-700 dark:text-teal-300"
                                    : "",
                              )}
                            >
                              {row.variance > 0 ? "+" : ""}
                              {currency(row.variance)}
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1.5">
                                <span className="text-xs tabular-nums">
                                  {row.execution === null
                                    ? "Sem previsão"
                                    : `${row.execution.toFixed(1)}%`}
                                </span>
                                <Progress
                                  aria-label={`Execução de ${row.category}`}
                                  value={Math.min(100, row.execution ?? 0)}
                                  className="h-1.5"
                                  indicatorClassName={
                                    row.variance < 0
                                      ? "bg-rose-500"
                                      : "bg-teal-500"
                                  }
                                />
                              </div>
                            </TableCell>
                            <TableCell>
                              <StatusBadge row={row} />
                            </TableCell>
                          </TableRow>
                          {expanded === row.key && (
                            <TableRow
                              id={`detail-${row.key}`}
                              className="bg-muted/30 hover:bg-muted/30"
                            >
                              <TableCell colSpan={7} className="p-4">
                                <div className="grid gap-5 lg:grid-cols-2">
                                  {[
                                    {
                                      title: "Previsões do período",
                                      items: row.forecasts,
                                      forecast: true,
                                    },
                                    {
                                      title: "Transações do período",
                                      items: row.transactions,
                                      forecast: false,
                                    },
                                  ].map((group) => (
                                    <div key={group.title}>
                                      <h3 className="mb-2 text-sm font-semibold">
                                        {group.title} ({group.items.length})
                                      </h3>
                                      {group.items.length === 0 ? (
                                        <p className="text-xs text-muted-foreground">
                                          Nenhum lançamento.
                                        </p>
                                      ) : (
                                        <ul className="max-h-64 space-y-2 overflow-y-auto pr-2">
                                          {[...group.items]
                                            .sort((a, b) =>
                                              a.date.localeCompare(b.date),
                                            )
                                            .map((item) => (
                                              <li
                                                key={item.id}
                                                className="flex items-start justify-between gap-3 border-b pb-2 text-xs"
                                              >
                                                <span className="min-w-0">
                                                  <span className="block break-words font-medium">
                                                    {item.description}
                                                  </span>
                                                  <span className="text-muted-foreground">
                                                    {item.date
                                                      .slice(0, 10)
                                                      .split("-")
                                                      .reverse()
                                                      .join("/")}{" "}
                                                    ·{" "}
                                                    {group.forecast
                                                      ? "Previsto"
                                                      : item.status ===
                                                          "pending"
                                                        ? "Pendente"
                                                        : "Realizado"}
                                                  </span>
                                                </span>
                                                <span className="shrink-0 tabular-nums">
                                                  {currency(
                                                    Math.abs(item.amount),
                                                  )}
                                                </span>
                                              </li>
                                            ))}
                                        </ul>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </TableCell>
                            </TableRow>
                          )}
                        </React.Fragment>
                      ))}
                    </TableBody>
                  </Table>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Realizado considera apenas transações concluídas ou pagas.
                    Pendentes aparecem separadamente e canceladas são
                    desconsideradas. As previsões usam o mês de competência
                    cadastrado. Em períodos em andamento, receitas abaixo da
                    previsão podem ser recebidas até o encerramento.
                  </p>
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
}
