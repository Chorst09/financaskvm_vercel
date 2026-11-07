"use client";

import * as React from 'react';
import type { ForecastItem } from '@/lib/types';
import { ChartPanel3D } from '@/components/ui/chart-panel-3d';

export function ForecastedCategorySpendingChart({ forecastItems, type = 'expense' }: { forecastItems: ForecastItem[]; type?: 'income' | 'expense' }) {
  const data = React.useMemo(() => {
    const totals = new Map<string, number>();
    forecastItems.filter(item => item.type === type).forEach(item => {
      const value = Math.abs(Number(item.amount));
      if (!Number.isFinite(value) || value === 0) return;
      const name = item.category || 'Sem categoria';
      totals.set(name, (totals.get(name) || 0) + value);
    });
    return Array.from(totals, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [forecastItems, type]);

  return <ChartPanel3D title={type === 'expense' ? 'Despesas por categoria' : 'Receitas por categoria'}
    description={`Composição das ${type === 'expense' ? 'despesas' : 'receitas'} previstas no mês selecionado. Alterne o modelo para comparar valores ou participação.`}
    data={data} defaultView={type === 'income' ? 'pie' : 'bar'} />;
}
