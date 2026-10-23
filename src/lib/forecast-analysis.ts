import type { ForecastItem } from './types';

type ForecastEntry = Pick<ForecastItem, 'date' | 'amount' | 'type' | 'category' | 'creditCardId' | 'explicitBankName'>;

// Forecast dates identify a calendar month, independent of the viewer's timezone.
export function forecastMonthKey(date: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}/.test(date) || !Number.isFinite(Date.parse(date))) return null;
  return date.slice(0, 7);
}

export function forecastCalendarMonth(date: string): Date {
  const key = forecastMonthKey(date);
  if (!key) throw new Error('Mes de previsao invalido');
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1);
}

export function forecastMagnitude(amount: number): number {
  const value = Number(amount);
  return Number.isFinite(value) ? Math.abs(value) : 0;
}

export function isCardForecast(item: ForecastEntry, categoryIsCard = false): boolean {
  return item.type === 'expense' && Boolean(item.creditCardId || item.explicitBankName?.trim() || categoryIsCard);
}

export function forecastMonthlyProjection(items: ForecastEntry[], month: Date, count = 6) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(month.getFullYear(), month.getMonth() + index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const totals = { income: 0, expenses: 0 };
    items.forEach(item => {
      if (forecastMonthKey(item.date) !== key) return;
      if (item.type === 'income') totals.income += forecastMagnitude(item.amount);
      if (item.type === 'expense') totals.expenses += forecastMagnitude(item.amount);
    });
    return { date, key, ...totals };
  });
}
