"use client";

import * as React from 'react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertOctagon, AlertTriangle, BellRing, CheckCircle2, ChevronRight, Filter, Info, ListChecks, PieChart as PieIcon, Settings2, X, BarChart3 } from 'lucide-react';
import type { ForecastItem } from '@/lib/types';
import { forecastMagnitude, forecastMonthKey, forecastMonthlyProjection } from '@/lib/forecast-analysis';
import {
  DEFAULT_ALERT_SETTINGS, OTHER_CATEGORY, categoryBreakdown, monthKeyOf,
  type CategorySlice, type ForecastAlert, type ForecastAlertSettings,
} from '@/lib/forecast-insights';
import { forecastCurrency, forecastPercent } from './forecast-chart-utils';
import { getCategoryIcon } from '@/components/transactions/categories';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

const INCOME = '#10b981';
const EXPENSE = '#f43f5e';
// Paleta categórica validada para fundo escuro, sempre na mesma ordem.
const CATEGORY_COLORS = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#9887ef', '#0aac23', '#eb6263'];
const OTHER_COLOR = '#64748b';

export const sliceColor = (slice: CategorySlice, index: number) =>
  slice.name === OTHER_CATEGORY ? OTHER_COLOR : CATEGORY_COLORS[index % CATEGORY_COLORS.length];

const compactBRL = (value: number) =>
  new Intl.NumberFormat('pt-BR', { notation: 'compact', style: 'currency', currency: 'BRL', maximumFractionDigits: 1 }).format(value);

const panel = 'rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl shadow-xl p-4 sm:p-6';

function PanelHeader({ icon: Icon, eyebrow, title, description, color, children }: {
  icon: React.ElementType; eyebrow: string; title: string; description?: string; color: string; children?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0 space-y-1">
        <div className={cn('flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider', color)}><Icon className="h-4 w-4" />{eyebrow}</div>
        <h3 className="text-lg font-bold text-white">{title}</h3>
        {description && <p className="text-sm text-slate-400">{description}</p>}
      </div>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Resumo do mês                                                       */
/* ------------------------------------------------------------------ */

export function ForecastSummaryCard({ month, income, expenses, expenseSlices, onSelectCategory }: {
  month: Date; income: number; expenses: number; expenseSlices: CategorySlice[];
  onSelectCategory: (name: string) => void;
}) {
  const balance = income - expenses;
  const monthName = format(month, 'MMMM', { locale: ptBR });
  const top = expenseSlices.filter(slice => slice.name !== OTHER_CATEGORY).slice(0, 3);
  const committed = income > 0 ? expenses / income * 100 : null;

  let sentence: string;
  if (income === 0 && expenses === 0) sentence = `Ainda não há previsões para ${monthName}. Adicione receitas e despesas para ver o resumo.`;
  else if (balance >= 0) sentence = `Em ${monthName} você prevê receber ${forecastCurrency(income)} e gastar ${forecastCurrency(expenses)}. Devem sobrar ${forecastCurrency(balance)}${committed !== null ? `, ou ${forecastPercent(100 - committed)} da receita` : ''}.`;
  else sentence = `Em ${monthName} as despesas previstas (${forecastCurrency(expenses)}) passam as receitas (${forecastCurrency(income)}). Faltam ${forecastCurrency(-balance)} para fechar o mês.`;

  const rows = [
    { label: 'Receitas previstas', value: income, color: INCOME },
    { label: 'Despesas previstas', value: expenses, color: EXPENSE },
  ];
  const max = Math.max(income, expenses) || 1;

  return (
    <section className={panel} aria-labelledby="forecast-summary-title">
      <PanelHeader icon={ListChecks} eyebrow="Resumo das previsões" title={`Como fica ${monthName}`} color="text-cyan-400" />
      <p id="forecast-summary-title" className="mb-5 text-sm leading-relaxed text-slate-200">{sentence}</p>

      <div className="space-y-3">
        {rows.map(row => (
          <div key={row.label}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-300"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: row.color }} />{row.label}</span>
              <span className="font-semibold tabular-nums text-white">{forecastCurrency(row.value)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-950/80" aria-hidden="true">
              <div className="h-full rounded-full" style={{ width: `${row.value / max * 100}%`, backgroundColor: row.color }} />
            </div>
          </div>
        ))}
        <div className={cn('flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm', balance < 0 ? 'border-rose-500/30 bg-rose-500/10' : 'border-emerald-500/30 bg-emerald-500/10')}>
          <span className="font-medium text-slate-200">Saldo previsto ao final do mês</span>
          <span className={cn('text-base font-black tabular-nums', balance < 0 ? 'text-rose-300' : 'text-emerald-300')}>{forecastCurrency(balance)}</span>
        </div>
      </div>

      <div className="mt-5">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Principais despesas</p>
        {top.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhuma despesa prevista neste mês.</p>
        ) : (
          <ul className="space-y-1">
            {top.map((slice, index) => {
              const Icon = getCategoryIcon(slice.name);
              return (
                <li key={slice.name}>
                  <button type="button" onClick={() => onSelectCategory(slice.name)}
                    className="group flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${sliceColor(slice, index)}26` }}>
                      <Icon className="h-4 w-4" style={{ color: sliceColor(slice, index) }} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-white">{slice.name}</span>
                      <span className="text-xs text-slate-400">{forecastPercent(slice.share)} · {slice.count} {slice.count === 1 ? 'item' : 'itens'}</span>
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-white">{forecastCurrency(slice.value)}</span>
                    <ChevronRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-slate-300" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Alertas                                                             */
/* ------------------------------------------------------------------ */

const SETTINGS_KEY = 'forecast-alert-settings';

export function useForecastAlertSettings() {
  const [settings, setSettings] = React.useState<ForecastAlertSettings>(DEFAULT_ALERT_SETTINGS);
  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      if (raw) setSettings({ ...DEFAULT_ALERT_SETTINGS, ...JSON.parse(raw) });
    } catch { /* configuração inválida: usa o padrão */ }
  }, []);
  const update = React.useCallback((next: ForecastAlertSettings) => {
    setSettings(next);
    try { window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)); } catch { /* sem armazenamento */ }
  }, []);
  return [settings, update] as const;
}

const SEVERITY = {
  critical: { icon: AlertOctagon, label: 'Crítico', box: 'border-rose-500/40 bg-rose-500/10', text: 'text-rose-300' },
  warning: { icon: AlertTriangle, label: 'Atenção', box: 'border-amber-500/40 bg-amber-500/10', text: 'text-amber-300' },
  info: { icon: Info, label: 'Próximos meses', box: 'border-sky-500/30 bg-sky-500/10', text: 'text-sky-300' },
} as const;

function AlertSettingsPopover({ settings, onChange }: { settings: ForecastAlertSettings; onChange: (s: ForecastAlertSettings) => void }) {
  const [limit, setLimit] = React.useState(settings.expenseLimit?.toString() ?? '');
  const [percent, setPercent] = React.useState(String(settings.commitmentPercent));
  React.useEffect(() => {
    setLimit(settings.expenseLimit?.toString() ?? '');
    setPercent(String(settings.commitmentPercent));
  }, [settings]);
  const save = () => {
    const parsedLimit = Number(limit.replace(/\./g, '').replace(',', '.'));
    const parsedPercent = Number(percent.replace(',', '.'));
    onChange({
      expenseLimit: limit.trim() && Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : null,
      commitmentPercent: Number.isFinite(parsedPercent) && parsedPercent > 0 ? Math.min(parsedPercent, 200) : DEFAULT_ALERT_SETTINGS.commitmentPercent,
    });
  };
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 gap-1.5 rounded-xl text-slate-300 hover:text-white"><Settings2 className="h-4 w-4" /><span className="hidden sm:inline">Configurar</span></Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 space-y-4 rounded-2xl border-white/10 bg-[#07131D] text-slate-100">
        <div>
          <p className="font-semibold">Quando avisar</p>
          <p className="text-xs text-slate-400">Os avisos aparecem aqui e como notificação ao abrir a tela.</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="forecast-limit">Limite de despesas no mês (R$)</Label>
          <Input id="forecast-limit" inputMode="decimal" placeholder="Sem limite" value={limit} onChange={e => setLimit(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="forecast-percent">Avisar quando as despesas passarem de (% da receita)</Label>
          <Input id="forecast-percent" inputMode="numeric" value={percent} onChange={e => setPercent(e.target.value)} />
        </div>
        <Button size="sm" className="w-full" onClick={save}>Salvar</Button>
      </PopoverContent>
    </Popover>
  );
}

export function ForecastAlertsCard({ alerts, settings, onSettingsChange, onSelectCategory, onSelectMonth }: {
  alerts: ForecastAlert[]; settings: ForecastAlertSettings; onSettingsChange: (s: ForecastAlertSettings) => void;
  onSelectCategory: (name: string) => void; onSelectMonth: (monthKey: string) => void;
}) {
  return (
    <section className={panel} aria-label="Alertas das previsões">
      <PanelHeader icon={BellRing} eyebrow="Alertas" title={alerts.length ? `${alerts.length} ${alerts.length === 1 ? 'ponto de atenção' : 'pontos de atenção'}` : 'Tudo dentro do previsto'}
        description={settings.expenseLimit ? `Limite mensal: ${forecastCurrency(settings.expenseLimit)} · aviso a partir de ${settings.commitmentPercent}% da receita` : `Aviso a partir de ${settings.commitmentPercent}% da receita comprometida`}
        color="text-amber-400">
        <AlertSettingsPopover settings={settings} onChange={onSettingsChange} />
      </PanelHeader>
      {alerts.length === 0 ? (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          Nenhum desvio importante: saldo positivo, dentro do limite e sem categorias fora do padrão.
        </div>
      ) : (
        <ul className="space-y-2">
          {alerts.map(alert => {
            const style = SEVERITY[alert.severity];
            const action = alert.category ? () => onSelectCategory(alert.category!)
              : alert.id.startsWith('future-') && alert.monthKey ? () => onSelectMonth(alert.monthKey!) : undefined;
            const body = (
              <>
                <style.icon className={cn('mt-0.5 h-4 w-4 shrink-0', style.text)} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-white">{alert.title}<span className={cn('text-[10px] font-bold uppercase tracking-wider', style.text)}>{style.label}</span></span>
                  <span className="block text-xs leading-relaxed text-slate-300">{alert.description}</span>
                </span>
                {action && <span className="self-center whitespace-nowrap text-xs font-medium text-slate-300">{alert.category ? 'Ver itens' : 'Ver mês'} <ChevronRight className="inline h-3 w-3" /></span>}
              </>
            );
            return (
              <li key={alert.id}>
                {action ? (
                  <button type="button" onClick={action} className={cn('flex w-full items-start gap-3 rounded-xl border p-3 text-left transition hover:brightness-125', style.box)}>{body}</button>
                ) : (
                  <div className={cn('flex items-start gap-3 rounded-xl border p-3', style.box)}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Barras mês a mês                                                    */
/* ------------------------------------------------------------------ */

export function ForecastMonthlyBars({ items, month, onSelectMonth }: { items: ForecastItem[]; month: Date; onSelectMonth: (month: Date) => void }) {
  const data = React.useMemo(() => forecastMonthlyProjection(items, month, 6).map(row => ({
    ...row, label: format(row.date, 'MMM/yy', { locale: ptBR }), balance: row.income - row.expenses,
  })), [items, month]);
  const selectedKey = monthKeyOf(month);
  const hasData = data.some(row => row.income > 0 || row.expenses > 0);

  return (
    <section className={panel} aria-label="Receitas e despesas previstas nos próximos meses">
      <PanelHeader icon={BarChart3} eyebrow="Próximos 6 meses" title="Receitas x despesas previstas" color="text-emerald-400"
        description="Clique em um mês para ver os detalhes dele.">
        <div className="hidden shrink-0 items-center gap-4 text-xs text-slate-300 sm:flex">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: INCOME }} />Receitas</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: EXPENSE }} />Despesas</span>
        </div>
      </PanelHeader>
      <div className="mb-3 flex items-center gap-4 text-xs text-slate-300 sm:hidden">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: INCOME }} />Receitas</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: EXPENSE }} />Despesas</span>
      </div>
      {hasData ? (
        <>
          <div className="h-[240px] w-full sm:h-[280px]" role="img" aria-label={data.map(row => `${row.label}: receitas ${forecastCurrency(row.income)}, despesas ${forecastCurrency(row.expenses)}`).join('. ')}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} barGap={2} barCategoryGap="28%" margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
                onClick={(state: { activePayload?: { payload: { date: Date } }[] }) => { const row = state?.activePayload?.[0]?.payload; if (row) onSelectMonth(row.date); }}>
                <CartesianGrid vertical={false} stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={10} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} width={64} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={value => compactBRL(Number(value))} />
                <Tooltip cursor={{ fill: 'rgba(148,163,184,0.08)' }} content={({ active, payload }) => {
                  const row = active && payload?.[0]?.payload;
                  if (!row) return null;
                  return (
                    <div className="min-w-[200px] rounded-xl border border-white/10 bg-[#07131D] p-3 text-xs shadow-xl">
                      <p className="mb-2 font-semibold capitalize text-white">{format(row.date, 'MMMM yyyy', { locale: ptBR })}</p>
                      {[['Receitas', row.income, INCOME], ['Despesas', row.expenses, EXPENSE]].map(([label, value, color]) => (
                        <p key={label as string} className="flex justify-between gap-4 text-slate-300"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: color as string }} />{label}</span><span className="tabular-nums text-white">{forecastCurrency(value as number)}</span></p>
                      ))}
                      <p className="mt-1.5 flex justify-between gap-4 border-t border-white/10 pt-1.5 font-semibold text-slate-200"><span>Saldo</span><span className={cn('tabular-nums', row.balance < 0 ? 'text-rose-300' : 'text-emerald-300')}>{forecastCurrency(row.balance)}</span></p>
                    </div>
                  );
                }} />
                <Bar dataKey="income" name="Receitas" radius={[4, 4, 0, 0]} maxBarSize={36} className="cursor-pointer">
                  {data.map(row => <Cell key={row.key} fill={INCOME} fillOpacity={row.key === selectedKey ? 1 : 0.45} />)}
                </Bar>
                <Bar dataKey="expenses" name="Despesas" radius={[4, 4, 0, 0]} maxBarSize={36} className="cursor-pointer">
                  {data.map(row => <Cell key={row.key} fill={EXPENSE} fillOpacity={row.key === selectedKey ? 1 : 0.45} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {data.map(row => (
              <button key={row.key} type="button" onClick={() => onSelectMonth(row.date)}
                className={cn('rounded-xl border px-2 py-1.5 text-center transition', row.key === selectedKey ? 'border-cyan-400/50 bg-cyan-400/10' : 'border-white/5 hover:bg-white/5')}>
                <span className="block text-[11px] capitalize text-slate-400">{row.label}</span>
                <span className={cn('block text-xs font-semibold tabular-nums', row.balance < 0 ? 'text-rose-300' : 'text-emerald-300')}>{compactBRL(row.balance)}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-slate-500">Valores abaixo das barras: saldo previsto de cada mês.</p>
        </>
      ) : (
        <div className="flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-400">
          <BarChart3 className="h-8 w-8 text-slate-600" />Adicione receitas e despesas previstas para ver os próximos meses.
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Pizza por categoria com detalhamento                                */
/* ------------------------------------------------------------------ */

export function ForecastCategoryExplorer({ items, month, type, onTypeChange, selected, onSelect, onFilterTable }: {
  items: ForecastItem[]; month: Date; type: 'income' | 'expense'; onTypeChange: (type: 'income' | 'expense') => void;
  selected: string | null; onSelect: (name: string | null) => void; onFilterTable: (categories: string[]) => void;
}) {
  const slices = React.useMemo(() => categoryBreakdown(items, month, type, 6), [items, month, type]);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const selectedSlice = slices.find(slice => slice.name === selected)
    ?? slices.find(slice => slice.members?.includes(selected ?? ''));
  const selectedIndex = selectedSlice ? slices.indexOf(selectedSlice) : -1;
  const members = selectedSlice?.members ?? (selectedSlice ? [selectedSlice.name] : []);

  const detailItems = React.useMemo(() => {
    if (!selectedSlice) return [];
    const key = monthKeyOf(month);
    return items
      .filter(item => item.type === type && forecastMonthKey(item.date) === key && members.includes(item.category?.trim() || 'Sem categoria'))
      .sort((a, b) => forecastMagnitude(b.amount) - forecastMagnitude(a.amount));
  }, [items, month, type, selectedSlice, members]);

  const label = type === 'expense' ? 'despesas' : 'receitas';

  return (
    <section className={panel} aria-label={`Distribuição das ${label} por categoria`}>
      <PanelHeader icon={PieIcon} eyebrow="Por categoria" title={`Para onde vão as ${label}`} color="text-violet-400"
        description="Clique em uma fatia ou categoria para ver os lançamentos.">
        <div className="flex shrink-0 rounded-xl border border-white/10 bg-slate-950/60 p-1" role="tablist">
          {(['expense', 'income'] as const).map(option => (
            <button key={option} type="button" role="tab" aria-selected={type === option} onClick={() => { onTypeChange(option); onSelect(null); }}
              className={cn('rounded-lg px-3 py-1 text-xs font-semibold transition', type === option ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white')}>
              {option === 'expense' ? 'Despesas' : 'Receitas'}
            </button>
          ))}
        </div>
      </PanelHeader>

      {slices.length === 0 ? (
        <div className="flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-400">
          <PieIcon className="h-8 w-8 text-slate-600" />Nenhuma {type === 'expense' ? 'despesa' : 'receita'} prevista neste mês.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div>
            <div className="relative mx-auto h-[220px] max-w-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={({ active, payload }) => {
                    const slice = active && payload?.[0]?.payload as CategorySlice | undefined;
                    if (!slice) return null;
                    return <div className="rounded-xl border border-white/10 bg-[#07131D] p-2.5 text-xs shadow-xl"><p className="font-semibold text-white">{slice.name}</p><p className="tabular-nums text-slate-300">{forecastCurrency(slice.value)} · {forecastPercent(slice.share)}</p></div>;
                  }} />
                  <Pie data={slices} dataKey="value" nameKey="name" innerRadius={62} outerRadius={100} paddingAngle={slices.length > 1 ? 1.5 : 0}
                    stroke="#0b1520" strokeWidth={2} isAnimationActive={false} className="cursor-pointer"
                    onClick={(slice: CategorySlice) => onSelect(selected === slice.name ? null : slice.name)}>
                    {slices.map((slice, index) => (
                      <Cell key={slice.name} fill={sliceColor(slice, index)} fillOpacity={selectedIndex === -1 || selectedIndex === index ? 1 : 0.3} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
                <span className="text-[11px] text-slate-400">{selectedSlice ? selectedSlice.name : `Total de ${label}`}</span>
                <span className="text-base font-bold tabular-nums text-white">{forecastCurrency(selectedSlice ? selectedSlice.value : total)}</span>
                {selectedSlice && <span className="text-[11px] text-slate-400">{forecastPercent(selectedSlice.share)}</span>}
              </div>
            </div>
            <ul className="mt-4 space-y-0.5" aria-label={`Categorias de ${label}`}>
              {slices.map((slice, index) => (
                <li key={slice.name}>
                  <button type="button" onClick={() => onSelect(selected === slice.name ? null : slice.name)} aria-pressed={selectedIndex === index}
                    className={cn('flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition', selectedIndex === index ? 'bg-white/10' : 'hover:bg-white/5')}>
                    <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: sliceColor(slice, index) }} />
                    <span className="min-w-0 flex-1 truncate text-slate-200">{slice.name}</span>
                    <span className="text-xs tabular-nums text-slate-400">{forecastPercent(slice.share)}</span>
                    <span className="w-24 text-right text-sm font-semibold tabular-nums text-white">{forecastCurrency(slice.value)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
            {!selectedSlice ? (
              <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-2 text-center text-sm text-slate-400">
                <PieIcon className="h-7 w-7 text-slate-600" />
                Escolha uma categoria para ver o detalhamento dos lançamentos previstos.
              </div>
            ) : (
              <>
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-semibold text-white"><span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: sliceColor(selectedSlice, selectedIndex) }} />{selectedSlice.name}</p>
                    <p className="text-xs text-slate-400">{detailItems.length} {detailItems.length === 1 ? 'lançamento' : 'lançamentos'} · {forecastCurrency(selectedSlice.value)} · {forecastPercent(selectedSlice.share)} das {label}</p>
                    {selectedSlice.members && <p className="mt-1 text-xs text-slate-500">Inclui: {selectedSlice.members.join(', ')}</p>}
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 w-7 shrink-0 p-0 text-slate-400" onClick={() => onSelect(null)} title="Fechar detalhamento"><X className="h-4 w-4" /></Button>
                </div>
                <ul className="max-h-[300px] divide-y divide-white/5 overflow-y-auto pr-1">
                  {detailItems.map(item => {
                    const value = forecastMagnitude(item.amount);
                    return (
                      <li key={item.id} className="flex items-center gap-3 py-2.5 text-sm">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-slate-100">{item.description}{item.currentInstallment && item.totalInstallments ? <span className="text-slate-500"> ({item.currentInstallment}/{item.totalInstallments})</span> : null}</span>
                          <span className="text-xs text-slate-500">
                            {selectedSlice.members ? `${item.category} · ` : ''}
                            {item.dueDate ? `vence ${format(parseISO(String(item.dueDate)), 'dd/MM')}` : item.isFixed ? 'fixa' : 'previsão do mês'}
                          </span>
                        </span>
                        <span className="text-right tabular-nums">
                          <span className="block font-semibold text-white">{forecastCurrency(value)}</span>
                          <span className="text-[11px] text-slate-500">{forecastPercent(selectedSlice.value > 0 ? value / selectedSlice.value * 100 : 0)}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <Button variant="outline" size="sm" className="mt-3 w-full gap-2 rounded-xl border-white/10 bg-slate-900/60 text-slate-200 hover:bg-slate-800 hover:text-white" onClick={() => onFilterTable(members)}>
                  <Filter className="h-3.5 w-3.5" /> Filtrar a tabela por {selectedSlice.members ? 'estas categorias' : 'esta categoria'}
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
