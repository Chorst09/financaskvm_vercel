// Dados de exemplo da landing pública. Um único cenário, usado por todas as
// telas da página: o que aparece nos lançamentos, no previsto x realizado e nas
// metas sai daqui e é calculado no navegador. A página diz na tela que é uma
// demonstração.

export type LandingEntry = {
  day: number;
  label: string;
  category: string;
  amount: number;
  planned: boolean; // estava no previsto do mês?
};

export const OPENING_BALANCE = 2480;
export const MONTH_LABEL = 'Dezembro';
export const DAYS_IN_MONTH = 31;

// O que a família planejou para o mês (previsto).
export const FORECAST: Array<{ day: number; label: string; amount: number }> = [
  { day: 1, label: 'Salário', amount: 6200 },
  { day: 6, label: 'Aluguel', amount: -1850 },
  { day: 8, label: 'Mercado', amount: -700 },
  { day: 10, label: 'Fatura do cartão', amount: -1215 },
  { day: 12, label: 'Combustível', amount: -300 },
  { day: 20, label: 'Freela de design', amount: 900 },
  { day: 22, label: 'Contas da casa', amount: -450 },
  { day: 27, label: 'Mercado', amount: -600 },
];

// O que de fato aconteceu (realizado).
export const ENTRIES: LandingEntry[] = [
  { day: 1, label: 'Salário', category: 'Renda', amount: 6200, planned: true },
  { day: 6, label: 'Aluguel', category: 'Moradia', amount: -1850, planned: true },
  { day: 8, label: 'Mercado do mês', category: 'Alimentação', amount: -642.3, planned: true },
  { day: 10, label: 'Fatura do cartão', category: 'Cartão', amount: -1214.9, planned: true },
  { day: 12, label: 'Combustível', category: 'Transporte', amount: -280, planned: true },
  { day: 14, label: 'Farmácia', category: 'Saúde', amount: -96.4, planned: false },
  { day: 16, label: 'Jantar fora', category: 'Lazer', amount: -138, planned: false },
  { day: 18, label: 'Conserto do carro', category: 'Transporte', amount: -650, planned: false },
  { day: 20, label: 'Freela de design', category: 'Renda', amount: 900, planned: true },
  { day: 22, label: 'Contas da casa', category: 'Moradia', amount: -438.7, planned: true },
  { day: 27, label: 'Mercado', category: 'Alimentação', amount: -571.2, planned: true },
];

// Compra parcelada usada na tela de cartões.
export const INSTALLMENT = {
  label: 'Geladeira frost free',
  card: 'Cartão principal',
  total: 3490,
  count: 10,
  firstMonth: 0, // janeiro do ano seguinte
  year: 2027,
};

export const MONTHS_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export const GOALS: Array<{ name: string; target: number; saved: number; monthly: number }> = [
  { name: 'Reserva de emergência', target: 18000, saved: 11400, monthly: 600 },
  { name: 'Viagem de julho', target: 8000, saved: 3150, monthly: 700 },
  { name: 'Reforma da cozinha', target: 15000, saved: 6900, monthly: 450 },
];

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const formatBRL = (value: number) => brl.format(value);
export const formatSigned = (value: number) =>
  `${value < 0 ? '−' : '+'}${brl.format(Math.abs(value))}`;

/** Saldo ao fim de cada dia (índice 0 = dia 1). */
export function dailyBalances(items: Array<{ day: number; amount: number }>) {
  const out: number[] = [];
  let running = OPENING_BALANCE;
  for (let d = 1; d <= DAYS_IN_MONTH; d++) {
    for (const it of items) if (it.day === d) running += it.amount;
    out.push(Math.round(running * 100) / 100);
  }
  return out;
}

/** Totais de despesa por categoria para os primeiros `count` lançamentos. */
export function categoryTotals(count: number) {
  const totals = new Map<string, number>();
  ENTRIES.slice(0, count).forEach((e) => {
    if (e.amount < 0) totals.set(e.category, (totals.get(e.category) ?? 0) + -e.amount);
  });
  return totals;
}

export const EXPENSE_CATEGORIES = Array.from(
  new Set(ENTRIES.filter((e) => e.amount < 0).map((e) => e.category)),
);
