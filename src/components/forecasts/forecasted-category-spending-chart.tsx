"use client";

import * as React from 'react';
import { BarChart3 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ForecastItem } from '@/lib/types';
import { useAllCategories } from '@/hooks/useAllCategories';
import { forecastCurrency, forecastPercent, FORECAST_COLORS } from './forecast-chart-utils';

export function ForecastedCategorySpendingChart({ forecastItems }: { forecastItems: ForecastItem[] }) {
  const { getCategoryByName } = useAllCategories();
  const [expanded, setExpanded] = React.useState(false);
  const data = React.useMemo(() => {
    const totals = new Map<string, number>();
    forecastItems.filter(item => item.type === 'expense').forEach(item => {
      const value = Math.abs(Number(item.amount));
      if (!Number.isFinite(value) || value === 0) return;
      const name = item.category || 'Sem categoria';
      totals.set(name, (totals.get(name) || 0) + value);
    });
    return Array.from(totals, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [forecastItems]);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const visibleData = expanded ? data : data.slice(0, 5);
  
  return (
    <Card className="min-w-0 rounded-2xl border-border/60 shadow-sm">
      <CardHeader className="pb-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400"><BarChart3 className="h-4 w-4" /> ONDE VOCÊ VAI GASTAR</div>
        <CardTitle className="text-lg">Despesas por categoria</CardTitle>
        <CardDescription>Da maior para a menor participação no mês selecionado.</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/20 p-6 text-center">
            <BarChart3 className="h-8 w-8 text-muted-foreground/50" />
            <p className="font-medium">Nenhuma despesa prevista</p>
            <p className="text-sm text-muted-foreground">Adicione uma previsão ou selecione outro mês para ver a distribuição.</p>
          </div>
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b pb-4">
              <span className="text-sm text-muted-foreground">Total previsto</span>
              <span className="text-2xl font-semibold tracking-tight tabular-nums">{forecastCurrency(total)}</span>
            </div>
            <ul className="space-y-5" aria-label="Despesas previstas por categoria">
              {visibleData.map((item, index) => {
                const Icon = getCategoryByName(item.name)?.icon;
                const share = item.value / total * 100;
                return (
                  <li key={item.name}>
                    <div className="mb-2 flex items-start justify-between gap-3 text-sm">
                      <span className="flex min-w-0 items-start gap-2 font-medium">{Icon && <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />}<span className="break-words">{item.name}</span></span>
                      <span className="shrink-0 text-right tabular-nums"><span className="font-semibold">{forecastCurrency(item.value)}</span><span className="ml-2 text-xs text-muted-foreground">{forecastPercent(share)}</span></span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                      <div className="h-full rounded-full" style={{ width: `${share}%`, backgroundColor: FORECAST_COLORS[index % FORECAST_COLORS.length] }} />
                    </div>
                  </li>
                );
              })}
            </ul>
            {data.length > 5 && <button type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} className="mt-5 w-full rounded-lg border py-2 text-sm font-medium hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">{expanded ? 'Mostrar principais categorias' : `Ver todas as ${data.length} categorias`}</button>}
            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Cada barra representa a participação da categoria no total de despesas previstas.</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
