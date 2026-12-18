"use client";

import { Bar3DShape, Pie3DShape } from "@/components/ui/chart-shapes-3d";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { analyzeComparison, currency } from "@/lib/planned-vs-actual";

import { ChartPanel3D } from "@/components/ui/chart-panel-3d";
import { CategoryVariance2DChart } from "@/components/analytics/financial-2d-charts";

type Analysis = ReturnType<typeof analyzeComparison>;
export type ChartMetric = "Expense" | "Income" | "Balance";
const colors = [
  "#6366f1",
  "#14b8a6",
  "#f59e0b",
  "#ec4899",
  "#0ea5e9",
  "#8b5cf6",
];
const axisMoney = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
const tooltipStyle = {
  backgroundColor: "hsl(var(--popover))",
  color: "hsl(var(--popover-foreground))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 12,
};
const monthLabel = (month: string) =>
  new Date(`${month}-15T12:00:00`).toLocaleDateString("pt-BR", {
    month: "short",
    year: "2-digit",
  });

function EmptyChart() {
  return (
    <div className="flex h-72 items-center justify-center rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
      Sem valores para exibir neste período.
    </div>
  );
}

export function PlannedActualCharts({
  analysis,
  metric,
  onMetricChange,
}: {
  analysis: Analysis;
  metric: ChartMetric;
  onMetricChange: (metric: ChartMetric) => void;
}) {
  const forecastKey = `forecasted${metric}`;
  const realizedKey = `realized${metric}`;
  const categories = analysis.rows
    .filter(
      (row) =>
        row.type === (metric === "Income" ? "income" : "expense") &&
        (row.forecasted > 0 || row.realized > 0),
    )
    .sort((a, b) => b.realized - a.realized || b.forecasted - a.forecasted)
    .slice(0, 8);
  const expenses = analysis.rows
    .filter((row) => row.type === "expense" && row.realized > 0)
    .sort((a, b) => b.realized - a.realized);
  const distribution = expenses
    .slice(0, 5)
    .map((row) => ({ name: row.category, value: row.realized }));
  if (expenses.length > 5)
    distribution.push({
      name: "Demais categorias",
      value: expenses.slice(5).reduce((sum, row) => sum + row.realized, 0),
    });
  const hasMonthlyValues = analysis.monthly.some(
    (row) => row[forecastKey] !== 0 || row[realizedKey] !== 0,
  );
  return (
    <div className="space-y-6">
      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <ChartPanel3D title="Resultado realizado por mês" description="Receitas menos despesas concluídas. O histórico acompanha o mesmo período da evolução mensal." allowPie={false} data={analysis.monthly.map(row => ({ name: monthLabel(row.month), value: row.realizedBalance, color: row.realizedBalance < 0 ? '#f43f5e' : '#0ea5e9' }))} />
        <ChartPanel3D title="Taxa de economia mensal" description="Percentual das receitas realizadas que restou após as despesas. Meses sem receitas ficam sem taxa." unit="percent" allowPie={false} data={analysis.monthly.filter(row => row.realizedIncome > 0).map(row => ({ name: monthLabel(row.month), value: row.realizedBalance / row.realizedIncome * 100, color: row.realizedBalance < 0 ? '#f43f5e' : '#14b8a6' }))} />
      </div>
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="text-lg">Evolução do planejamento</CardTitle>
            <CardDescription className="mt-1">
              Compare o plano com os valores efetivamente realizados a cada mês.
            </CardDescription>
          </div>
          <Select value={metric} onValueChange={onMetricChange}>
            <SelectTrigger
              className="w-full sm:w-40"
              aria-label="Indicador do gráfico"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Expense">Despesas</SelectItem>
              <SelectItem value="Income">Receitas</SelectItem>
              <SelectItem value="Balance">Saldo</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {!hasMonthlyValues ? (
            <EmptyChart />
          ) : (
            <div
              className="h-80 w-full min-w-0"
              role="img"
              aria-label="Gráfico de evolução mensal dos valores previstos e realizados. Valores disponíveis no detalhamento e na exportação CSV."
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  accessibilityLayer
                  data={analysis.monthly}
                  margin={{ top: 16, right: 16, left: 8, bottom: 8 }}
                >
                  <CartesianGrid
                    stroke="hsl(var(--border))"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tickFormatter={monthLabel}
                    tick={{
                      fill: "hsl(var(--muted-foreground))",
                      fontSize: 12,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={axisMoney}
                    tick={{
                      fill: "hsl(var(--muted-foreground))",
                      fontSize: 12,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value: number) => currency(value)}
                    labelFormatter={monthLabel}
                    contentStyle={tooltipStyle}
                  />
                  <Legend
                    iconType="circle"
                    wrapperStyle={{ fontSize: 12, paddingTop: 16 }}
                  />
                  <Line
                    type="monotone"
                    dataKey={forecastKey}
                    name="Previsto"
                    stroke="#818cf8"
                    strokeWidth={2}
                    strokeDasharray="6 5"
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey={realizedKey}
                    name="Realizado"
                    stroke="#14b8a6"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
      <div className="grid gap-6 xl:grid-cols-5">
        <Card className="min-w-0 xl:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg">Comparativo por categoria</CardTitle>
            <CardDescription>
              Até 8 categorias de{" "}
              {metric === "Income" ? "receitas" : "despesas"}, ordenadas pelo
              realizado.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {categories.length === 0 ? (
              <EmptyChart />
            ) : (
              <div
                className="h-80"
                role="img"
                aria-label="Barras de previsto e realizado por categoria. Consulte os números na tabela abaixo."
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    accessibilityLayer
                    data={categories}
                    layout="vertical"
                    margin={{ left: 0, right: 20, bottom: 8 }}
                  >
                    <CartesianGrid
                      stroke="hsl(var(--border))"
                      strokeDasharray="3 3"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      tickFormatter={axisMoney}
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "hsl(var(--muted-foreground))",
                        fontSize: 11,
                      }}
                    />
                    <YAxis
                      type="category"
                      dataKey="category"
                      width={105}
                      tickFormatter={(name: string) =>
                        name.length > 15 ? `${name.slice(0, 14)}…` : name
                      }
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "hsl(var(--muted-foreground))",
                        fontSize: 11,
                      }}
                    />
                    <Tooltip
                      formatter={(value: number) => currency(value)}
                      contentStyle={tooltipStyle}
                      cursor={{ fill: "hsl(var(--muted))" }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                    <Bar shape={<Bar3DShape />} isAnimationActive={false} activeBar={<Bar3DShape />}
                      dataKey="forecasted"
                      name="Previsto"
                      fill="#818cf8"
                      radius={[0, 4, 4, 0]}
                    />
                    <Bar shape={<Bar3DShape />} isAnimationActive={false} activeBar={<Bar3DShape />}
                      dataKey="realized"
                      name="Realizado"
                      fill="#14b8a6"
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="min-w-0 xl:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Para onde foi o dinheiro?</CardTitle>
            <CardDescription>
              Participação nas despesas realizadas do período.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {distribution.length === 0 ? (
              <EmptyChart />
            ) : (
              <>
                <div
                  className="relative h-52"
                  role="img"
                  aria-label="Distribuição das despesas por categoria, com valores e percentuais na legenda abaixo."
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie activeIndex={0} activeShape={<Pie3DShape />} inactiveShape={<Pie3DShape />} isAnimationActive={false}
                        data={distribution}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={65}
                        outerRadius={90}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {distribution.map((row, index) => (
                          <Cell
                            key={row.name}
                            fill={colors[index % colors.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => currency(value)}
                        contentStyle={tooltipStyle}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xs text-muted-foreground">
                      Realizado
                    </span>
                    <span className="text-sm font-bold">
                      {currency(analysis.realizedExpense)}
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  {distribution.map((row, index) => (
                    <div
                      key={row.name}
                      className="flex items-center gap-2 text-xs"
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ background: colors[index % colors.length] }}
                      />
                      <span
                        className="min-w-0 flex-1 truncate"
                        title={row.name}
                      >
                        {row.name}
                      </span>
                      <span className="font-medium tabular-nums">
                        {currency(row.value)}
                      </span>
                      <span className="w-10 text-right text-muted-foreground">
                        {((row.value / analysis.realizedExpense) * 100).toFixed(
                          0,
                        )}
                        %
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Desvio por categoria: onde sobrou e onde estourou o orçamento */}
      <CategoryVariance2DChart
        data={analysis.rows
          .filter((row) => row.type === "expense" && (row.forecasted > 0 || row.realized > 0))
          .sort((a, b) => Math.max(b.forecasted, b.realized) - Math.max(a.forecasted, a.realized))
          .map((row) => ({
            category: row.category,
            forecasted: row.forecasted,
            realized: row.realized,
          }))}
      />
    </div>
  );
}
