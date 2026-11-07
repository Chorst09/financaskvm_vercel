"use client";

import { Pie3DShape } from "@/components/ui/chart-shapes-3d";

import * as React from 'react';
import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import { CreditCard } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import type { ForecastItem } from '@/lib/types';
import { getCategoryByName } from '@/components/transactions/categories';
import { useCreditCards } from '@/hooks/useCreditCards';
import { isCardForecast } from '@/lib/forecast-analysis';
import { forecastCurrency, forecastPercent, FORECAST_COLORS } from './forecast-chart-utils';

export function ForecastedCardSpendingChart({ forecastItems }: { forecastItems: ForecastItem[] }) {
  const { getCreditCardById } = useCreditCards();
  const data = React.useMemo(() => {
    const totals = new Map<string, { name: string; value: number }>();
    forecastItems.filter(item => isCardForecast(item, getCategoryByName(item.category)?.isCreditCard)).forEach(item => {
      const value = Math.abs(Number(item.amount));
      if (!Number.isFinite(value) || value === 0) return;
      const card = item.creditCardId ? getCreditCardById(item.creditCardId) : undefined;
      const key = item.creditCardId || item.explicitBankName || 'other';
      const name = card ? `${card.name || card.bankName || 'Cartão'}${card.cardFlag ? ` (${card.cardFlag})` : ''}` : item.explicitBankName || 'Cartão não identificado';
      const previous = totals.get(key);
      totals.set(key, { name, value: (previous?.value || 0) + value });
    });
    return Array.from(totals, ([id, item]) => ({ id, ...item })).sort((a, b) => b.value - a.value);
  }, [forecastItems, getCreditCardById]);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const chartData = data.map((item, index) => ({ ...item, fill: FORECAST_COLORS[index % FORECAST_COLORS.length] }));
  
  return (
    <Card className="min-w-0 rounded-2xl border-border/60 shadow-sm">
      <CardHeader className="pb-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-violet-600 dark:text-violet-400"><CreditCard className="h-4 w-4" /> SEUS CARTÕES</div>
        <CardTitle className="text-lg">Distribuição entre cartões</CardTitle>
        <CardDescription>Veja quanto cada cartão representa nas despesas previstas.</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/20 p-6 text-center">
            <CreditCard className="h-8 w-8 text-muted-foreground/50" />
            <p className="font-medium">Nenhuma despesa de cartão prevista</p>
            <p className="text-sm text-muted-foreground">Os cartões aparecerão aqui quando houver previsões no mês selecionado.</p>
          </div>
        ) : (
          <>
            <div className="relative mx-auto max-w-[300px]">
              <ChartContainer config={{ value: { label: 'Despesa prevista', color: FORECAST_COLORS[0] } }} className="h-[240px] w-full aspect-auto">
                <PieChart accessibilityLayer>
                  <Tooltip cursor={false} content={({ active, payload }) => active && payload?.length ? <div className="max-w-[240px] rounded-xl border bg-background p-3 text-sm shadow-lg"><p className="mb-1 font-medium">{payload[0].name}</p><p className="tabular-nums">{forecastCurrency(Number(payload[0].value))} · {forecastPercent(Number(payload[0].value) / total * 100)}</p></div> : null} />
                  <Pie activeIndex={0} activeShape={<Pie3DShape />} inactiveShape={<Pie3DShape />} isAnimationActive={false} data={chartData} dataKey="value" nameKey="name" innerRadius={78} outerRadius={104} paddingAngle={data.length > 1 ? 3 : 0} cornerRadius={5} stroke="hsl(var(--card))" strokeWidth={2}>
                    {chartData.map(item => <Cell key={item.id} fill={item.fill} />)}
                  </Pie>
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1" aria-hidden="true">
                <span className="text-xs text-muted-foreground">Total em cartões</span>
                <span className="text-lg font-semibold tabular-nums">{forecastCurrency(total)}</span>
                <span className="text-xs text-muted-foreground">{data.length} {data.length === 1 ? 'cartão' : 'cartões'}</span>
              </div>
            </div>
            <p className="sr-only">Total em cartões: {forecastCurrency(total)}</p>
            <ul className="divide-y" aria-label="Despesas previstas por cartão">
              {chartData.map(item => <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm"><span className="flex min-w-0 items-center gap-2"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.fill }} /><span className="break-words">{item.name}</span></span><span className="shrink-0 text-right tabular-nums"><span className="block font-semibold">{forecastCurrency(item.value)}</span><span className="text-xs text-muted-foreground">{forecastPercent(item.value / total * 100)}</span></span></li>)}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Estes valores já fazem parte das despesas por categoria.</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
