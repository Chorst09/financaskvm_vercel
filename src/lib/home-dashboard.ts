import { addMonths, format, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  getTransactionMonthKey,
  getTransactionSortTime,
  isCompletedLikeStatus,
  isTransactionInMonth,
} from './transaction-helpers';
import { calculateTransactionMonthSummary } from './transaction-month-summary';

/**
 * Cálculos da Página Principal. Tudo aqui é puro (sem React) para poder ser
 * testado e reaproveitado pelos dashboards.
 */

export type HomeTransaction = {
  id: string;
  description: string;
  amount: number;
  type: string;
  date: string;
  status?: string | null;
  category?: { name?: string; color?: string } | string | null;
  bankAccount?: { name?: string } | null;
  creditCard?: { id?: string; name?: string } | null;
  creditCardId?: string | null;
};

export type HomeCreditCard = { id: string; name: string; dueDay: number };

const CATEGORY_COLORS = ['#F97316', '#FACC15', '#38BDF8', '#818CF8', '#F43F5E', '#34D399'];
const OTHERS_COLOR = '#C084FC';

const categoryName = (category: HomeTransaction['category']) =>
  (typeof category === 'string' ? category : category?.name)?.trim() || 'Sem categoria';

const round = (value: number) => Math.round(value * 100) / 100;

const dayStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** Converte a data (YYYY-MM-DD...) em data local ao meio-dia, sem efeito de fuso. */
export function calendarDate(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12);
  return new Date(value);
}

export type MonthPoint = {
  key: string;
  label: string;
  income: number;
  expense: number;
  net: number;
  /** Saldo acumulado no fim do mês (mesma regra dos cards de saldo). */
  balance: number;
};

/** Série mensal de receitas, despesas, resultado e saldo final, terminando no mês informado. */
export function monthlySeries(transactions: HomeTransaction[], endMonth: Date, count: number): MonthPoint[] {
  return Array.from({ length: count }, (_, index) => {
    const month = subMonths(endMonth, count - index - 1);
    const summary = calculateTransactionMonthSummary(transactions, month);
    const label = format(month, 'MMM', { locale: ptBR });
    return {
      key: format(month, 'yyyy-MM'),
      label: label.charAt(0).toUpperCase() + label.slice(1),
      income: summary.totalIncome,
      expense: summary.totalExpenses,
      net: summary.monthlyNet,
      balance: summary.balance,
    };
  });
}

export type CategorySlice = { name: string; value: number; percentage: number; color: string };

/** Despesas concluídas do mês por categoria: as 5 maiores e o restante em "Outras". */
export function expenseCategories(transactions: HomeTransaction[], month: Date, top = 5): CategorySlice[] {
  const totals = new Map<string, { value: number; color?: string }>();
  for (const t of transactions) {
    if (t.type !== 'expense' || !isCompletedLikeStatus(t.status) || !isTransactionInMonth(t.date, month)) continue;
    const name = categoryName(t.category);
    const entry = totals.get(name) ?? { value: 0, color: typeof t.category === 'object' ? t.category?.color : undefined };
    entry.value += Math.abs(Number(t.amount) || 0);
    totals.set(name, entry);
  }
  const sorted = Array.from(totals.entries()).sort(([, a], [, b]) => b.value - a.value);
  const total = sorted.reduce((sum, [, entry]) => sum + entry.value, 0);
  if (total <= 0) return [];
  const used = new Set<string>();
  const pickColor = (index: number, preferred?: string) => {
    const color = preferred && /^#[0-9a-f]{6}$/i.test(preferred) && !used.has(preferred.toLowerCase())
      ? preferred
      : CATEGORY_COLORS.find((c) => !used.has(c.toLowerCase())) ?? CATEGORY_COLORS[index % CATEGORY_COLORS.length];
    used.add(color.toLowerCase());
    return color;
  };
  const slices: CategorySlice[] = sorted.slice(0, top).map(([name, entry], index) => ({
    name,
    value: round(entry.value),
    percentage: (entry.value / total) * 100,
    color: pickColor(index, entry.color),
  }));
  const rest = sorted.slice(top).reduce((sum, [, entry]) => sum + entry.value, 0);
  if (rest > 0) slices.push({ name: 'Outras', value: round(rest), percentage: (rest / total) * 100, color: OTHERS_COLOR });
  return slices;
}

export type RecentItem = {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  type: 'income' | 'expense';
  pending: boolean;
  iconType: 'salary' | 'supermarket' | 'gas' | 'rent' | 'general';
};

function iconFor(t: HomeTransaction): RecentItem['iconType'] {
  if (t.type === 'income') return 'salary';
  const text = `${t.description} ${categoryName(t.category)}`.toLowerCase();
  if (/mercad|aliment|padaria|feira|restaurante|ifood|comida/.test(text)) return 'supermarket';
  if (/combust|gasolina|posto|transporte|uber|ve[ií]culo/.test(text)) return 'gas';
  if (/aluguel|moradia|condom[ií]nio|casa|luz|[áa]gua|energia/.test(text)) return 'rent';
  return 'general';
}

function relativeDay(date: Date, today: Date): string {
  const diff = Math.round((dayStart(date).getTime() - dayStart(today).getTime()) / 86400000);
  if (diff === 0) return 'Hoje';
  if (diff === -1) return 'Ontem';
  if (diff === 1) return 'Amanhã';
  return format(date, 'dd/MM');
}

/**
 * Últimos lançamentos (não cancelados). Com busca, procura em todo o histórico
 * por descrição ou categoria; sem busca, mostra os do mês selecionado até hoje.
 */
export function recentTransactions(
  transactions: HomeTransaction[],
  month: Date,
  today: Date,
  search = '',
  limit = 4,
): RecentItem[] {
  const term = search.trim().toLocaleLowerCase('pt-BR');
  const endOfToday = dayStart(today).getTime() + 86400000;
  return transactions
    .filter((t) => t.status !== 'cancelled' && (t.type === 'income' || t.type === 'expense'))
    .filter((t) =>
      term
        ? `${t.description} ${categoryName(t.category)}`.toLocaleLowerCase('pt-BR').includes(term)
        : isTransactionInMonth(t.date, month) && calendarDate(t.date).getTime() < endOfToday,
    )
    .sort((a, b) => getTransactionSortTime(b.date) - getTransactionSortTime(a.date))
    .slice(0, limit)
    .map((t) => {
      const date = calendarDate(t.date);
      const where = t.creditCard?.name ? `Cartão ${t.creditCard.name}` : t.bankAccount?.name || categoryName(t.category);
      return {
        id: t.id,
        title: t.description,
        subtitle: `${relativeDay(date, today)} · ${where}`,
        amount: Math.abs(Number(t.amount) || 0),
        type: t.type === 'income' ? 'income' : 'expense',
        pending: !isCompletedLikeStatus(t.status),
        iconType: iconFor(t),
      };
    });
}

export type UpcomingItem = {
  id: string;
  date: Date;
  title: string;
  amount: number;
  overdue: boolean;
};

/**
 * Próximos compromissos: despesas pendentes até `days` dias à frente (e as
 * vencidas). Compras pendentes no cartão viram uma única fatura por cartão,
 * no próximo dia de vencimento do cartão.
 */
export function upcomingCommitments(
  transactions: HomeTransaction[],
  cards: HomeCreditCard[],
  today: Date,
  days = 30,
): UpcomingItem[] {
  const start = dayStart(today);
  const limit = new Date(start.getTime() + days * 86400000);
  const cardById = new Map(cards.map((card) => [card.id, card]));
  const invoices = new Map<string, UpcomingItem>();
  const items: UpcomingItem[] = [];

  const nextDueDate = (dueDay: number) => {
    const clamp = (base: Date) => {
      const last = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
      return new Date(base.getFullYear(), base.getMonth(), Math.min(Math.max(1, dueDay), last), 12);
    };
    const thisMonth = clamp(start);
    return thisMonth >= start ? thisMonth : clamp(addMonths(start, 1));
  };

  for (const t of transactions) {
    if (t.type !== 'expense' || t.status !== 'pending') continue;
    const cardId = t.creditCardId || t.creditCard?.id;
    const card = cardId ? cardById.get(cardId) : undefined;
    if (card) {
      const purchase = calendarDate(t.date);
      if (purchase > limit) continue;
      const due = nextDueDate(card.dueDay);
      const existing = invoices.get(card.id);
      if (existing) existing.amount = round(existing.amount + Math.abs(t.amount));
      else invoices.set(card.id, { id: `card-${card.id}`, date: due, title: `Fatura ${card.name}`, amount: round(Math.abs(t.amount)), overdue: false });
      continue;
    }
    const date = calendarDate(t.date);
    if (date > limit) continue;
    items.push({ id: t.id, date, title: t.description, amount: round(Math.abs(t.amount)), overdue: date < start });
  }
  return [...items, ...invoices.values()].sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** Quantas transações existem (qualquer status) para saber se o usuário já começou a usar o sistema. */
export function hasAnyTransaction(transactions: HomeTransaction[]) {
  return transactions.some((t) => getTransactionMonthKey(t.date));
}
