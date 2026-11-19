"use client";

import * as React from 'react';
import { format } from 'date-fns';
import { forecastMonthlyProjection, forecastMagnitude } from '@/lib/forecast-analysis';
import { ptBR } from 'date-fns/locale';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { TrendingUp, ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import type { ForecastItem } from '@/lib/types';
import { forecastCurrency, forecastPercent } from './forecast-chart-utils';

const config = {
  income: { label: 'Receitas previstas', color: '#10b981' },
  expenses: { label: 'Despesas previstas', color: '#f43f5e' },
};

export function ForecastOverviewChart({ forecastItems, timelineItems, month }: { forecastItems: ForecastItem[]; timelineItems: ForecastItem[]; month: Date }) {
  const id = React.useId().replace(/:/g, '');
  const data = React.useMemo(() => {
    return forecastMonthlyProjection(timelineItems, month).map(({ date, income, expenses }) => ({
      month: format(date, 'MMM/yy', { locale: ptBR }), income, expenses,
    }));
  }, [timelineItems, month]);
  const totals = React.useMemo(() => forecastItems.reduce((sum, item) => {
    const value = forecastMagnitude(item.amount);
    if (Number.isFinite(value)) sum[item.type === 'income' ? 'income' : 'expenses'] += value;
    return sum;
  }, { income: 0, expenses: 0 }), [forecastItems]);
  const balance = totals.income - totals.expenses;
  const ratio = totals.income > 0 ? totals.expenses / totals.income * 100 : null;
  const hasData = data.some(item => item.income > 0 || item.expenses > 0);

  return (
    <Card className="overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl shadow-xl">
      <CardHeader className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-cyan-400"><TrendingUp className="h-4 w-4" /> VISÃO DO MÊS</div>
          <CardTitle className="text-xl font-bold text-white">Seu planejamento dos próximos meses</CardTitle>
          <CardDescription className="text-slate-400">Projeção de 6 meses a partir de {format(month, 'MMMM yyyy', { locale: ptBR })}.</CardDescription>
        </div>
        <div className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${balance < 0 ? 'bg-rose-500/15 border-rose-500/30 text-rose-200 shadow-[0_0_15px_rgba(244,63,94,0.2)]' : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.2)]'}`}>
          <div className={`p-2 rounded-xl ${balance < 0 ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-slate-950'} font-bold shadow-md`}>
            <Wallet className="h-5 w-5 shrink-0" />
          </div>
          <div><p className="text-[11px] font-medium text-slate-300">Saldo previsto ao final do mês</p><p className="text-xl font-black tracking-tight tabular-nums text-white">{forecastCurrency(balance)}</p></div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {[{ label: 'Receitas previstas', value: totals.income, icon: ArrowDownLeft, color: 'text-emerald-400', fill: '#10b981', border: 'border-emerald-500/30 bg-emerald-950/20' }, { label: 'Despesas previstas', value: totals.expenses, icon: ArrowUpRight, color: 'text-rose-400', fill: '#f43f5e', border: 'border-rose-500/30 bg-rose-950/20' }].map(item => (
            <div key={item.label} className={`rounded-2xl border p-4 backdrop-blur-md ${item.border}`}>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-300"><item.icon className={`h-4 w-4 ${item.color}`} />{item.label}</div>
              <div className="mb-3 text-xl font-black tabular-nums text-white">{forecastCurrency(item.value)}</div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-950/80" aria-hidden="true"><div className="h-full rounded-full transition-all duration-500 shadow-sm" style={{ width: `${item.value / (Math.max(totals.income, totals.expenses) || 1) * 100}%`, backgroundColor: item.fill }} /></div>
            </div>
          ))}
        </div>
        {hasData ? (
          <>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground" aria-hidden="true">
              <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Receitas previstas</span>
              <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" />Despesas previstas</span>
            </div>
            <ChartContainer config={config} className="h-[260px] w-full aspect-auto sm:h-[300px]" role="img" aria-label={`Previsões mensais para seis meses. No mês selecionado: Receitas: ${forecastCurrency(totals.income)}. Despesas: ${forecastCurrency(totals.expenses)}.`}>
              <AreaChart accessibilityLayer data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={`${id}-income`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.22} /><stop offset="100%" stopColor="#10b981" stopOpacity={0.01} /></linearGradient>
                  <linearGradient id={`${id}-expenses`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f43f5e" stopOpacity={0.16} /><stop offset="100%" stopColor="#f43f5e" stopOpacity={0.01} /></linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="4 4" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tickMargin={12} minTickGap={16} />
                <YAxis axisLine={false} tickLine={false} tickMargin={8} width={72} tickFormatter={value => new Intl.NumberFormat('pt-BR', { notation: 'compact', style: 'currency', currency: 'BRL', maximumFractionDigits: 1 }).format(Number(value))} />
                <ChartTooltip content={<ChartTooltipContent labelFormatter={(_, payload) => `Previsão · ${payload[0]?.payload.month}`} formatter={(value, name) => <div className="flex w-full items-center justify-between gap-6"><span className="flex items-center gap-2 text-muted-foreground"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: config[name as keyof typeof config]?.color }} />{config[name as keyof typeof config]?.label}</span><span className="font-semibold tabular-nums">{forecastCurrency(Number(value))}</span></div>} />} />
                <Area type="linear" dataKey="income" stroke="#10b981" strokeWidth={2.5} fill={`url(#${id}-income)`} activeDot={{ r: 5, strokeWidth: 3 }} />
                <Area type="linear" dataKey="expenses" stroke="#f43f5e" strokeWidth={2.5} strokeDasharray="5 3" fill={`url(#${id}-expenses)`} activeDot={{ r: 5, strokeWidth: 3 }} />
              </AreaChart>
            </ChartContainer>
          </>
        ) : (
          <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/20 p-6 text-center"><TrendingUp className="mb-2 h-8 w-8 text-muted-foreground/50" /><p className="font-medium">Seu planejamento começa aqui</p><p className="text-sm text-muted-foreground">Adicione receitas e despesas previstas para visualizar os próximos meses.</p></div>
        )}
        <div className="flex flex-col gap-2 rounded-xl bg-muted/40 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="font-medium">{ratio === null ? (totals.expenses > 0 ? 'Há despesas previstas, mas nenhuma receita neste período.' : 'Nenhuma receita ou despesa prevista neste período.') : `${forecastPercent(ratio)} da receita prevista está comprometida.`}</span>
          <span className="text-xs text-muted-foreground">Projeção baseada nas previsões cadastradas, sem saldo inicial.</span>
        </div>
      </CardContent>
    </Card>
  );
}
