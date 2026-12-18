import type { ForecastItem } from './types';
import { forecastMagnitude, forecastMonthKey } from './forecast-analysis';

type InsightEntry = Pick<ForecastItem, 'date' | 'amount' | 'type' | 'category'>;

export const OTHER_CATEGORY = 'Outras categorias';

export interface CategorySlice {
  name: string;
  value: number;
  share: number;
  count: number;
  /** Categorias agrupadas em "Outras categorias". */
  members?: string[];
}

export function monthKeyOf(month: Date): string {
  return `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
}

function shiftMonth(month: Date, offset: number): Date {
  return new Date(month.getFullYear(), month.getMonth() + offset, 1);
}

export function monthTotals(items: InsightEntry[], month: Date) {
  const key = monthKeyOf(month);
  let income = 0;
  let expenses = 0;
  items.forEach(item => {
    if (forecastMonthKey(item.date) !== key) return;
    if (item.type === 'income') income += forecastMagnitude(item.amount);
    else if (item.type === 'expense') expenses += forecastMagnitude(item.amount);
  });
  return { income, expenses, balance: income - expenses };
}

/**
 * Soma por categoria do mês, do maior para o menor. Acima de `maxSlices`
 * fatias, as menores são agrupadas em "Outras categorias" para a pizza não
 * ficar ilegível.
 */
export function categoryBreakdown(items: InsightEntry[], month: Date, type: 'income' | 'expense', maxSlices = 6): CategorySlice[] {
  const key = monthKeyOf(month);
  const totals = new Map<string, { value: number; count: number }>();
  items.forEach(item => {
    if (item.type !== type || forecastMonthKey(item.date) !== key) return;
    const value = forecastMagnitude(item.amount);
    if (value === 0) return;
    const name = item.category?.trim() || 'Sem categoria';
    const current = totals.get(name) || { value: 0, count: 0 };
    totals.set(name, { value: current.value + value, count: current.count + 1 });
  });
  const total = Array.from(totals.values()).reduce((sum, item) => sum + item.value, 0);
  const sorted = Array.from(totals, ([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  const withShare = (slice: { name: string; value: number; count: number; members?: string[] }): CategorySlice => ({
    ...slice, share: total > 0 ? slice.value / total * 100 : 0,
  });
  if (sorted.length <= maxSlices) return sorted.map(withShare);
  const head = sorted.slice(0, maxSlices - 1);
  const tail = sorted.slice(maxSlices - 1);
  return [
    ...head.map(withShare),
    withShare({
      name: OTHER_CATEGORY,
      value: tail.reduce((sum, item) => sum + item.value, 0),
      count: tail.reduce((sum, item) => sum + item.count, 0),
      members: tail.map(item => item.name),
    }),
  ];
}

export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface ForecastAlert {
  id: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  category?: string;
  monthKey?: string;
}

export interface ForecastAlertSettings {
  /** Limite mensal de despesas em R$. null = sem limite. */
  expenseLimit: number | null;
  /** Percentual da receita a partir do qual as despesas viram alerta. */
  commitmentPercent: number;
}

export const DEFAULT_ALERT_SETTINGS: ForecastAlertSettings = { expenseLimit: null, commitmentPercent: 90 };

const brl = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pct = (value: number) => `${Math.round(value).toLocaleString('pt-BR')}%`;
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const monthLabel = (date: Date) => `${MONTHS[date.getMonth()]}/${String(date.getFullYear()).slice(2)}`;

/** Desvio mínimo para uma categoria ser considerada fora do padrão. */
export const CATEGORY_DEVIATION = { percent: 30, minAmount: 100, lookbackMonths: 3 };

/**
 * Regras de alerta para o mês selecionado. Usa todas as previsões (não só as
 * do mês) para comparar com a média dos meses anteriores e olhar os próximos.
 */
export function forecastAlerts(items: InsightEntry[], month: Date, settings: ForecastAlertSettings = DEFAULT_ALERT_SETTINGS, horizon = 6): ForecastAlert[] {
  const alerts: ForecastAlert[] = [];
  const { income, expenses, balance } = monthTotals(items, month);
  const key = monthKeyOf(month);

  if (balance < 0) {
    alerts.push({ id: 'negative-balance', severity: 'critical', monthKey: key, title: 'Saldo previsto negativo',
      description: `As despesas previstas superam as receitas em ${brl(-balance)} neste mês.` });
  }

  const limit = settings.expenseLimit;
  if (limit && limit > 0 && expenses > 0) {
    if (expenses > limit) {
      alerts.push({ id: 'limit-exceeded', severity: 'critical', monthKey: key, title: 'Limite de despesas ultrapassado',
        description: `Despesas previstas de ${brl(expenses)} passam o seu limite de ${brl(limit)} em ${brl(expenses - limit)}.` });
    } else if (expenses >= limit * 0.9) {
      alerts.push({ id: 'limit-near', severity: 'warning', monthKey: key, title: 'Perto do limite de despesas',
        description: `Você já previu ${pct(expenses / limit * 100)} do seu limite de ${brl(limit)}.` });
    }
  }

  if (income > 0 && balance >= 0 && expenses / income * 100 >= settings.commitmentPercent) {
    alerts.push({ id: 'commitment', severity: 'warning', monthKey: key, title: 'Receita quase toda comprometida',
      description: `${pct(expenses / income * 100)} da receita prevista já está comprometida com despesas (seu alerta é a partir de ${pct(settings.commitmentPercent)}).` });
  }
  if (income === 0 && expenses > 0) {
    alerts.push({ id: 'no-income', severity: 'warning', monthKey: key, title: 'Nenhuma receita prevista',
      description: 'Há despesas previstas neste mês, mas nenhuma entrada cadastrada.' });
  }

  // Categorias que fogem da média dos meses anteriores.
  const current = categoryBreakdown(items, month, 'expense', Number.POSITIVE_INFINITY);
  current.forEach(slice => {
    const previous = Array.from({ length: CATEGORY_DEVIATION.lookbackMonths }, (_, index) =>
      categoryBreakdown(items, shiftMonth(month, -(index + 1)), 'expense', Number.POSITIVE_INFINITY)
        .find(item => item.name === slice.name)?.value ?? 0);
    const months = previous.filter(value => value > 0);
    if (months.length === 0) return;
    const average = months.reduce((sum, value) => sum + value, 0) / months.length;
    const growth = (slice.value - average) / average * 100;
    if (growth >= CATEGORY_DEVIATION.percent && slice.value - average >= CATEGORY_DEVIATION.minAmount) {
      alerts.push({ id: `category-${slice.name}`, severity: 'warning', monthKey: key, category: slice.name,
        title: `${slice.name} acima do normal`,
        description: growth >= 100
          ? `${brl(slice.value)} previstos, ${(slice.value / average).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} vezes a média de ${brl(average)} dos meses anteriores.`
          : `${brl(slice.value)} previstos, ${pct(growth)} acima da média de ${brl(average)} dos meses anteriores.` });
    }
  });

  // Próximos meses que fecham no vermelho.
  for (let offset = 1; offset < horizon; offset++) {
    const next = shiftMonth(month, offset);
    const totals = monthTotals(items, next);
    if (totals.balance < 0) {
      alerts.push({ id: `future-${monthKeyOf(next)}`, severity: 'info', monthKey: monthKeyOf(next),
        title: `Saldo negativo em ${monthLabel(next)}`,
        description: `A previsão indica falta de ${brl(-totals.balance)} nesse mês.` });
    }
  }

  const order: Record<AlertSeverity, number> = { critical: 0, warning: 1, info: 2 };
  return alerts.sort((a, b) => order[a.severity] - order[b.severity]);
}
