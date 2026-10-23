export const forecastCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const forecastPercent = (value: number) =>
  `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;

export const FORECAST_COLORS = ['#8b5cf6', '#06b6d4', '#3b82f6', '#f59e0b', '#ec4899', '#14b8a6', '#6366f1', '#f97316'];
