"use client";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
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
import { currency } from "@/lib/planned-vs-actual";
import { dailyCashFlow } from "@/lib/financial-analysis";

export function FinancialCashFlowChart({
  data,
  monthLabel,
}: {
  data: ReturnType<typeof dailyCashFlow>;
  monthLabel: string;
}) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle className="text-lg">Pulso de caixa</CardTitle>
        <CardDescription>
          Resultado acumulado dos lançamentos realizados em {monthLabel}. O
          gráfico começa em zero e não inclui saldos bancários anteriores.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          className="h-72"
          role="img"
          aria-label="Resultado acumulado diário das receitas menos despesas, com detalhes dos lançamentos na aba Movimentações."
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              accessibilityLayer
              data={data}
              margin={{ left: 8, right: 16, top: 12, bottom: 8 }}
            >
              <defs>
                <linearGradient id="cashFlowFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="hsl(var(--border))"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                minTickGap={18}
              />
              <YAxis
                tickFormatter={(value) =>
                  new Intl.NumberFormat("pt-BR", {
                    notation: "compact",
                  }).format(value)
                }
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine
                y={0}
                stroke="hsl(var(--muted-foreground))"
                strokeDasharray="4 4"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  color: "hsl(var(--popover-foreground))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 12,
                }}
                formatter={(value: number) => currency(value)}
                labelFormatter={(day) => `Dia ${day}`}
              />
              <Area
                type="monotone"
                dataKey="balance"
                name="Resultado acumulado"
                stroke="#818cf8"
                strokeWidth={3}
                fill="url(#cashFlowFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
