"use client";

import * as React from "react";
import {
  CheckCircle2,
  Download,
  Search,
  Target,
  TriangleAlert,
  Wallet,
} from "lucide-react";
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
  analyzeComparison,
  categoryName,
  currency,
} from "@/lib/planned-vs-actual";
import {
  financialPerformance,
  signedAmount,
  transactionsCsv,
  type FinancialTransaction,
} from "@/lib/financial-analysis";
import {
  downloadCsv,
  monthName,
  percentage,
} from "./financial-dashboard-utils";
import { cn } from "@/lib/utils";
import { ChartPanel3D } from "@/components/ui/chart-panel-3d";

type Performance = ReturnType<typeof financialPerformance>;

export function FinancialOverview({
  performance,
  onCategoryClick,
}: {
  performance: Performance;
  onCategoryClick: (category: string) => void;
}) {
  const { analysis, rankedExpenses, alerts } = performance;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Aderência das despesas",
            value: percentage(performance.accuracy),
            detail:
              "Proximidade entre o total previsto e o realizado; não mede a conclusão do mês.",
            icon: Target,
          },
          {
            label: "Valor médio por despesa",
            value:
              performance.averageExpense === null
                ? "—"
                : currency(performance.averageExpense),
            detail: `Calculado sobre ${performance.expenseCount} despesas realizadas.`,
            icon: Wallet,
          },
          {
            label: "Despesas sem previsão",
            value: currency(analysis.unplannedExpense),
            detail: "Valores realizados em categorias sem orçamento.",
            icon: TriangleAlert,
          },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-5">
              <item.icon className="mb-3 h-5 w-5 text-indigo-500" />
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="mt-2 text-xl font-bold tabular-nums">
                {item.value}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {item.detail}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <ChartPanel3D title="Receitas e despesas realizadas" description="Valores concluídos no período selecionado. A diferença compõe o resultado do período." allowPie={false} data={[
          { name: 'Receitas', value: analysis.realizedIncome, color: '#14b8a6' },
          { name: 'Despesas', value: analysis.realizedExpense, color: '#f43f5e' },
          { name: 'Resultado', value: analysis.realizedBalance, color: analysis.realizedBalance < 0 ? '#f59e0b' : '#0ea5e9' },
        ]} />
        <ChartPanel3D title="Compromissos pendentes" description="Valores a receber e a pagar no período. Pendências não entram nos valores realizados." defaultView="pie" data={[
          { name: 'A receber', value: analysis.pendingIncome, color: '#0ea5e9' },
          { name: 'A pagar', value: analysis.pendingExpense, color: '#8b5cf6' },
        ]} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Categorias que mais pesam</CardTitle>
            <CardDescription>
              Até 5 categorias de despesas. Selecione uma para conferir os
              lançamentos.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {rankedExpenses.length === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">
                Sem despesas realizadas.
              </p>
            ) : (
              rankedExpenses.slice(0, 5).map((row) => (
                <button
                  key={row.key}
                  type="button"
                  onClick={() => onCategoryClick(row.category)}
                  className="block w-full space-y-2 rounded-lg p-2 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="truncate font-medium">{row.category}</span>
                    <span className="shrink-0 tabular-nums">
                      {currency(row.realized)}
                    </span>
                  </div>
                  <Progress
                    aria-label={`Participação de ${row.category} nas despesas`}
                    className="h-1.5"
                    value={(row.realized / analysis.realizedExpense) * 100}
                    indicatorClassName="bg-indigo-500"
                  />
                  <p className="text-xs text-muted-foreground">
                    {((row.realized / analysis.realizedExpense) * 100).toFixed(
                      1,
                    )}
                    % das despesas ·{" "}
                    {row.forecasted === 0
                      ? "Sem previsão"
                      : `Previsto: ${currency(row.forecasted)}`}
                  </p>
                </button>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TriangleAlert className="h-5 w-5 text-amber-500" />
              Radar financeiro
            </CardTitle>
            <CardDescription>
              Alertas calculados a partir dos lançamentos do período.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {alerts.length === 0 ? (
              <div className="flex gap-3 rounded-xl border border-teal-500/20 bg-teal-500/5 p-4">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-500" />
                <div>
                  <p className="text-sm font-semibold">
                    Nenhum alerta identificado
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Continue acompanhando as despesas e revise o planejamento
                    até o fechamento.
                  </p>
                </div>
              </div>
            ) : (
              alerts.map((alert) => (
                <div
                  key={alert.title}
                  className={cn(
                    "rounded-xl border p-4",
                    alert.severity === "warning"
                      ? "border-amber-500/20 bg-amber-500/5"
                      : "border-indigo-500/20 bg-indigo-500/5",
                  )}
                >
                  <p className="text-sm font-semibold">{alert.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {alert.description}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function FinancialReports({
  performance,
  history,
}: {
  performance: Performance;
  history: ReturnType<typeof analyzeComparison>;
}) {
  const { analysis, previous, rankedExpenses } = performance;
  const categoryKeys = Array.from(
    new Set([
      ...rankedExpenses.map((row) => row.key),
      ...previous.rows
        .filter((row) => row.type === "expense" && row.realized > 0)
        .map((row) => row.key),
    ]),
  );
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Histórico de resultados</CardTitle>
          <CardDescription>
            Receitas, despesas e saldo por mês. O histórico mostra pelo menos 6
            meses, incluindo o período selecionado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mês</TableHead>
                <TableHead className="text-right">Receitas</TableHead>
                <TableHead className="text-right">Despesas</TableHead>
                <TableHead className="text-right">Resultado</TableHead>
                <TableHead className="text-right">Saldo previsto</TableHead>
                <TableHead className="text-right">Economia</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.monthly.map((row) => (
                <TableRow key={row.month}>
                  <TableCell className="whitespace-nowrap font-medium capitalize">
                    {monthName(row.month)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right tabular-nums">
                    {currency(row.realizedIncome)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right tabular-nums">
                    {currency(row.realizedExpense)}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "whitespace-nowrap text-right font-medium tabular-nums",
                      row.realizedBalance < 0
                        ? "text-rose-700 dark:text-rose-300"
                        : "text-teal-700 dark:text-teal-300",
                    )}
                  >
                    {currency(row.realizedBalance)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-right tabular-nums">
                    {currency(row.forecastedBalance)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {percentage(
                      row.realizedIncome > 0
                        ? (row.realizedBalance / row.realizedIncome) * 100
                        : null,
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Mudanças por categoria</CardTitle>
          <CardDescription>
            Despesas no período selecionado comparadas ao período anterior de
            mesma duração.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Categoria</TableHead>
                <TableHead className="text-right">Anterior</TableHead>
                <TableHead className="text-right">Selecionado</TableHead>
                <TableHead className="text-right">Variação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categoryKeys.map((key) => {
                const current = analysis.rows.find((row) => row.key === key);
                const before = previous.rows.find((row) => row.key === key);
                const actual = current?.realized || 0;
                const old = before?.realized || 0;
                const difference = actual - old;
                return (
                  <TableRow key={key}>
                    <TableCell className="font-medium">
                      {current?.category || before?.category}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right tabular-nums">
                      {currency(old)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right tabular-nums">
                      {currency(actual)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "whitespace-nowrap text-right tabular-nums",
                        difference > 0
                          ? "text-rose-700 dark:text-rose-300"
                          : difference < 0
                            ? "text-teal-700 dark:text-teal-300"
                            : "",
                      )}
                    >
                      {old > 0
                        ? `${difference > 0 ? "+" : ""}${((difference / old) * 100).toFixed(1)}%`
                        : actual > 0
                          ? "Sem base anterior"
                          : "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
              {categoryKeys.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Sem despesas realizadas para comparar.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export function FinancialTransactions({
  transactions,
  initialCategory,
  filename,
}: {
  transactions: FinancialTransaction[];
  initialCategory: string;
  filename: string;
}) {
  const [search, setSearch] = React.useState(initialCategory);
  const [type, setType] = React.useState(initialCategory ? "expense" : "all");
  const [status, setStatus] = React.useState(
    initialCategory ? "completed" : "all",
  );
  const [page, setPage] = React.useState(1);
  const filtered = React.useMemo(
    () =>
      transactions
        .filter(
          (item) =>
            (type === "all" || item.type === type) &&
            (status === "all" ||
              (status === "pending"
                ? item.status === "pending"
                : item.status !== "pending")) &&
            `${item.description} ${categoryName(item.category)}`
              .toLocaleLowerCase("pt-BR")
              .includes(search.trim().toLocaleLowerCase("pt-BR")),
        )
        .sort(
          (a, b) =>
            b.date.localeCompare(a.date) ||
            a.description.localeCompare(b.description, "pt-BR"),
        ),
    [transactions, type, status, search],
  );
  React.useEffect(() => setPage(1), [search, type, status]);
  const pages = Math.max(1, Math.ceil(filtered.length / 15));
  const currentPage = Math.min(page, pages);
  const clear = () => {
    setSearch("");
    setType("all");
    setStatus("all");
  };
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap justify-between gap-3">
          <div>
            <CardTitle className="text-lg">Movimentações do período</CardTitle>
            <CardDescription className="mt-1">
              O CSV inclui todos os resultados filtrados, além da página
              visível.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            disabled={filtered.length === 0}
            onClick={() => downloadCsv(transactionsCsv(filtered), filename)}
          >
            <Download className="h-4 w-4" />
            Exportar lançamentos
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              aria-label="Buscar lançamento ou categoria"
              placeholder="Descrição ou categoria…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger aria-label="Filtrar tipo">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Receitas e despesas</SelectItem>
              <SelectItem value="income">Somente receitas</SelectItem>
              <SelectItem value="expense">Somente despesas</SelectItem>
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger aria-label="Filtrar situação">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as situações</SelectItem>
              <SelectItem value="completed">Realizadas</SelectItem>
              <SelectItem value="pending">Pendentes</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {(search || type !== "all" || status !== "all") && (
          <Button variant="ghost" size="sm" onClick={clear}>
            Limpar filtros
          </Button>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead className="min-w-48">Descrição / categoria</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Situação</TableHead>
              <TableHead className="text-right">Valor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered
              .slice((currentPage - 1) * 15, currentPage * 15)
              .map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="whitespace-nowrap text-xs">
                    {item.date.slice(0, 10).split("-").reverse().join("/")}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{item.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {categoryName(item.category)}
                    </p>
                  </TableCell>
                  <TableCell className="text-xs">
                    {item.type === "income" ? "Receita" : "Despesa"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-normal",
                        item.status === "pending"
                          ? "text-amber-700 dark:text-amber-300"
                          : "text-teal-700 dark:text-teal-300",
                      )}
                    >
                      {item.status === "pending" ? "Pendente" : "Realizado"}
                    </Badge>
                  </TableCell>
                  <TableCell
                    className={cn(
                      "whitespace-nowrap text-right font-medium tabular-nums",
                      item.type === "income"
                        ? "text-teal-700 dark:text-teal-300"
                        : "",
                    )}
                  >
                    {item.type === "income" ? "+" : ""}
                    {currency(signedAmount(item))}
                  </TableCell>
                </TableRow>
              ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  Nenhum lançamento corresponde aos filtros.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {filtered.length} lançamentos · Página {currentPage} de {pages}
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              Anterior
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={currentPage === pages}
              onClick={() => setPage(currentPage + 1)}
            >
              Próxima
            </Button>
          </div>
        </div>
        <div className="rounded-xl bg-muted/50 p-3 text-xs text-muted-foreground">
          Resultado dos realizados filtrados:{" "}
          <strong className="text-foreground">
            {currency(
              filtered
                .filter((item) => item.status !== "pending")
                .reduce((sum, item) => sum + signedAmount(item), 0),
            )}
          </strong>
          . Valores pendentes não entram neste resultado.
        </div>
      </CardContent>
    </Card>
  );
}
