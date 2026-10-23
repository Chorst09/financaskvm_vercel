"use client";

import * as React from 'react';
import { useCallback, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useCreditCards } from '@/hooks/useCreditCards';
import { useForecasts } from '@/hooks/useForecasts';
import { useTransactions } from '@/hooks/useTransactions';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard as CreditCardIcon,
  Filter,
  ReceiptText,
  ToggleLeft,
  ToggleRight,
  WalletCards,
} from 'lucide-react';
import { BankLogo } from '@/components/layout/BankLogo';
import { addMonths, differenceInCalendarDays, endOfMonth, format, isBefore, isSameMonth, startOfDay, startOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { CreditCard } from '@/lib/types';
import { cn } from '@/lib/utils';
import { isCompletedLikeStatus } from '@/lib/transaction-helpers';

interface UpcomingCreditCardBillsProps {
  currentMonth?: Date;
}

interface BillData {
  card: CreditCard;
  month: Date;
  dueDate: Date;
  paidAmount: number;
  pendingAmount: number;
  forecastedAmount: number;
  totalAmount: number;
  status: 'paid' | 'due-soon' | 'pending' | 'overdue';
  daysUntilDue: number;
  paymentProgress: number;
}

interface MonthCardSummary {
  cardId: string;
  cardName: string;
  logoKey?: string;
  photoUrl?: string;
  forecasted: number;
  paid: number;
  pending: number;
  actual: number;
  total: number;
}

interface MonthSummary {
  month: Date;
  total: number;
  open: number;
  paid: number;
  forecastedTotal: number;
  actualTotal: number;
  overdue: number;
  count: number;
  cards: MonthCardSummary[];
}

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const getCardName = (card: CreditCard) => card.bankName || (card as any).name || 'Cartao';
const getCardFlag = (card: CreditCard) => card.cardFlag || (card as any).cardNumber || 'Credito';
const getCardDueDay = (card: CreditCard) => Number(card.dueDateDay || (card as any).dueDay || 1);

const buildDueDate = (month: Date, dueDay: number) => {
  const monthStart = startOfMonth(month);
  const lastDay = endOfMonth(monthStart).getDate();
  return new Date(monthStart.getFullYear(), monthStart.getMonth(), Math.min(Math.max(dueDay, 1), lastDay));
};

const getMonthKey = (date: Date) => format(date, 'yyyy-MM');

export function UpcomingCreditCardBills({ currentMonth = new Date() }: UpcomingCreditCardBillsProps) {
  const { cards: creditCards = [] } = useCreditCards() || {};
  const { forecastItems = [] } = useForecasts() || {};
  const { transactions = [], editTransaction } = useTransactions() || {};

  const [selectedCardId, setSelectedCardId] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'paid' | 'pending' | 'overdue' | 'due-soon'>('all');
  const [togglingBill, setTogglingBill] = useState<string | null>(null);

  const yearStart = React.useMemo(
    () => startOfMonth(new Date(currentMonth.getFullYear(), 0, 1)),
    [currentMonth]
  );
  const months = React.useMemo(
    () => Array.from({ length: 12 }, (_, index) => addMonths(yearStart, index)),
    [yearStart]
  );

  const billsData = React.useMemo(() => {
    const today = startOfDay(new Date());
    const bills: BillData[] = [];

    months.forEach((targetMonth) => {
      creditCards.forEach((card) => {
        const dueDate = buildDueDate(targetMonth, getCardDueDay(card));

        const cardTransactions = transactions.filter((transaction) => {
          if (transaction.creditCardId !== card.id || transaction.type !== 'expense') {
            return false;
          }

          const transactionDate = new Date(transaction.date);
          return !Number.isNaN(transactionDate.getTime()) && isSameMonth(transactionDate, targetMonth);
        });

        const paidAmount = cardTransactions
          .filter((transaction) => isCompletedLikeStatus(transaction.status))
          .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0);

        const pendingAmount = cardTransactions
          .filter((transaction) => transaction.status === 'pending')
          .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0);

        const forecastedAmount = forecastItems
          .filter((item) => {
            if (item.creditCardId !== card.id || item.type !== 'expense') {
              return false;
            }

            const forecastDate = new Date(item.date);
            return !Number.isNaN(forecastDate.getTime()) && getMonthKey(forecastDate) === getMonthKey(targetMonth);
          })
          .reduce((sum, item) => sum + Math.abs(item.amount), 0);

        const totalAmount = paidAmount + pendingAmount + forecastedAmount;

        if (totalAmount <= 0) {
          return;
        }

        const openAmount = pendingAmount + forecastedAmount;
        const daysUntilDue = differenceInCalendarDays(dueDate, today);
        const paymentProgress = totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0;
        const status: BillData['status'] =
          openAmount <= 0
            ? 'paid'
            : isBefore(dueDate, today)
              ? 'overdue'
              : daysUntilDue <= 7
                ? 'due-soon'
                : 'pending';

        bills.push({
          card,
          month: targetMonth,
          dueDate,
          paidAmount,
          pendingAmount,
          forecastedAmount,
          totalAmount,
          status,
          daysUntilDue,
          paymentProgress,
        });
      });
    });

    return bills.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  }, [creditCards, forecastItems, months, transactions]);

  const filteredBillsData = React.useMemo(() => {
    return billsData.filter(bill => {
      if (selectedCardId !== 'all' && bill.card.id !== selectedCardId) return false;
      if (selectedMonth !== 'all' && getMonthKey(bill.month) !== selectedMonth) return false;
      if (selectedStatus !== 'all' && bill.status !== selectedStatus) return false;
      return true;
    });
  }, [billsData, selectedCardId, selectedMonth, selectedStatus]);

  const summary = React.useMemo(() => {
    const totalAmount = filteredBillsData.reduce((sum, bill) => sum + bill.totalAmount, 0);
    const paidAmount = filteredBillsData.reduce((sum, bill) => sum + bill.paidAmount, 0);
    const openAmount = filteredBillsData.reduce((sum, bill) => sum + bill.pendingAmount + bill.forecastedAmount, 0);
    const overdueAmount = filteredBillsData
      .filter((bill) => bill.status === 'overdue')
      .reduce((sum, bill) => sum + bill.pendingAmount + bill.forecastedAmount, 0);
    const nextOpenBill = filteredBillsData.find((bill) => bill.status !== 'paid' && bill.daysUntilDue >= 0) || filteredBillsData.find((bill) => bill.status !== 'paid') || null;

    return {
      totalAmount,
      paidAmount,
      openAmount,
      overdueAmount,
      nextOpenBill,
      paidCount: filteredBillsData.filter((bill) => bill.status === 'paid').length,
      openCount: filteredBillsData.filter((bill) => bill.status !== 'paid').length,
      billCount: filteredBillsData.length,
    };
  }, [filteredBillsData]);

  const monthSummaries = React.useMemo(
    () =>
      months.map<MonthSummary>((month) => {
        const monthBills = filteredBillsData.filter((bill) => isSameMonth(bill.month, month));

        const cards: MonthCardSummary[] = creditCards
          .map<MonthCardSummary | null>(card => {
            const cardBills = monthBills.filter(b => b.card.id === card.id);
            if (cardBills.length === 0) return null;
            const forecasted = cardBills.reduce((s, b) => s + b.forecastedAmount, 0);
            const paid = cardBills.reduce((s, b) => s + b.paidAmount, 0);
            const pending = cardBills.reduce((s, b) => s + b.pendingAmount, 0);
            const actual = paid + pending;
            const total = cardBills.reduce((s, b) => s + b.totalAmount, 0);
            return { cardId: card.id, cardName: getCardName(card), logoKey: card.logoKey, photoUrl: card.photoUrl, forecasted, paid, pending, actual, total };
          })
          .filter((c): c is MonthCardSummary => c !== null);

        const total = cards.reduce((s, c) => s + c.total, 0);
        const forecastedTotal = cards.reduce((s, c) => s + c.forecasted, 0);
        const actualTotal = cards.reduce((s, c) => s + c.actual, 0);
        const paid = cards.reduce((s, c) => s + c.paid, 0);
        const open = cards.reduce((s, c) => s + c.pending + c.forecasted, 0);
        const overdue = monthBills
          .filter(b => b.status === 'overdue')
          .reduce((s, b) => s + b.pendingAmount + b.forecastedAmount, 0);

        return {
          month,
          total,
          open,
          paid,
          forecastedTotal,
          actualTotal,
          overdue,
          count: monthBills.length,
          cards,
        };
      }),
    [filteredBillsData, months, creditCards]
  );

  const cardAnnualTotals = React.useMemo(() => {
    return creditCards
      .map(card => {
        const cardBills = filteredBillsData.filter(bill => bill.card.id === card.id);
        const total = cardBills.reduce((sum, bill) => sum + bill.totalAmount, 0);
        const paid = cardBills.reduce((sum, bill) => sum + bill.paidAmount, 0);
        const open = cardBills.reduce((sum, bill) => sum + bill.pendingAmount + bill.forecastedAmount, 0);
        return { card, total, paid, open, billCount: cardBills.length };
      })
      .filter(item => item.billCount > 0)
      .sort((a, b) => b.total - a.total);
  }, [filteredBillsData, creditCards]);

  const currentAndFutureBills = React.useMemo(
    () =>
      filteredBillsData.filter(
        (bill) =>
          bill.daysUntilDue >= 0 ||
          bill.status === 'overdue' ||
          bill.status === 'due-soon'
      ),
    [filteredBillsData]
  );

  const handleToggleBillStatus = useCallback(async (bill: BillData, markAsPaid: boolean) => {
    const key = `${bill.card.id}-${bill.month.toISOString()}`;
    setTogglingBill(key);

    try {
      const monthTransactions = transactions.filter(t => {
        if (t.creditCardId !== bill.card.id || t.type !== 'expense') return false;
        const tDate = new Date(t.date);
        return !Number.isNaN(tDate.getTime()) && isSameMonth(tDate, bill.month);
      });

      const targetTransactions = monthTransactions.filter(t =>
        markAsPaid ? t.status === 'pending' : isCompletedLikeStatus(t.status)
      );

      if (targetTransactions.length === 0) return;

      await Promise.all(
        targetTransactions.map(t => editTransaction(t.id, { status: markAsPaid ? 'completed' : 'pending' }))
      );
    } finally {
      setTogglingBill(null);
    }
  }, [transactions, editTransaction]);

  const getStatusBadge = (bill: BillData) => {
    if (bill.status === 'paid') {
      return (
        <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300">
          Pago
        </Badge>
      );
    }

    if (bill.status === 'overdue') {
      return <Badge variant="destructive">Vencida</Badge>;
    }

    if (bill.status === 'due-soon') {
      return (
        <Badge className="border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/60 dark:text-amber-300">
          {bill.daysUntilDue === 0 ? 'Vence hoje' : `${bill.daysUntilDue} dias`}
        </Badge>
      );
    }

    return <Badge variant="outline">{bill.daysUntilDue} dias</Badge>;
  };

  const getStatusIcon = (status: BillData['status']) => {
    if (status === 'paid') return <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
    if (status === 'overdue') return <AlertCircle className="h-4 w-4 text-destructive" />;
    if (status === 'due-soon') return <Clock3 className="h-4 w-4 text-amber-600 dark:text-amber-400" />;
    return <CalendarDays className="h-4 w-4 text-sky-600 dark:text-sky-400" />;
  };

  if (billsData.length === 0) {
    return (
      <Card className="overflow-hidden border-sky-200/70 bg-gradient-to-br from-white via-sky-50 to-emerald-50 shadow-xl dark:border-sky-900/50 dark:from-slate-950 dark:via-sky-950/30 dark:to-emerald-950/20">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-sky-600 p-3 text-white shadow-lg shadow-sky-600/20">
              <WalletCards className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <CardTitle className="font-headline text-xl">Próximas Faturas</CardTitle>
              <CardDescription>Resumo anual dos cartões em {currentMonth.getFullYear()}.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex min-h-44 flex-col items-center justify-center rounded-b-2xl border-t border-sky-100/80 bg-white/55 text-center dark:border-sky-900/40 dark:bg-slate-950/30">
          <ReceiptText className="mb-3 h-9 w-9 text-sky-600 dark:text-sky-400" />
          <p className="max-w-sm text-sm text-muted-foreground">
            Nenhuma fatura encontrada para {currentMonth.getFullYear()}. Cadastre compras, pagamentos ou previsões vinculadas aos cartões.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-sky-200/70 bg-gradient-to-br from-white via-sky-50 to-emerald-50 shadow-xl dark:border-sky-900/50 dark:from-slate-950 dark:via-sky-950/30 dark:to-emerald-950/20">
      <CardHeader className="space-y-5 pb-4">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(280px,360px)] xl:items-start">
          <div className="flex min-w-0 items-start gap-3">
            <div className="shrink-0 rounded-xl bg-sky-600 p-3 text-white shadow-lg shadow-sky-600/20">
              <WalletCards className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <CardTitle className="font-headline text-xl leading-tight">Próximas Faturas</CardTitle>
              <CardDescription>
                Resumo anual de {currentMonth.getFullYear()}, vencimentos e status por cartão.
              </CardDescription>
            </div>
          </div>
          <div className="rounded-xl border border-border/70 bg-background/75 px-4 py-3 text-left xl:text-right">
            <p className="text-xs font-medium uppercase text-muted-foreground">Total anual dos cartões</p>
            <p className="break-words text-2xl font-bold leading-tight text-foreground sm:text-3xl">
              {currency.format(summary.totalAmount)}
            </p>
            <p className="text-xs text-muted-foreground sm:text-sm">
              {summary.billCount} fatura{summary.billCount === 1 ? '' : 's'} mapeada{summary.billCount === 1 ? '' : 's'} • {currency.format(summary.openAmount)} em aberto
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="min-w-0 rounded-xl border border-border/70 bg-background/75 p-3">
            <p className="text-xs text-muted-foreground">Total mapeado</p>
            <p className="break-words text-lg font-bold leading-tight">{currency.format(summary.totalAmount)}</p>
          </div>
          <div className="min-w-0 rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/40">
            <p className="text-xs text-emerald-700 dark:text-emerald-300">Já pago</p>
            <p className="break-words text-lg font-bold leading-tight text-emerald-800 dark:text-emerald-200">{currency.format(summary.paidAmount)}</p>
          </div>
          <div className="min-w-0 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/60 dark:bg-amber-950/40">
            <p className="text-xs text-amber-700 dark:text-amber-300">Pendente/previsto</p>
            <p className="break-words text-lg font-bold leading-tight text-amber-800 dark:text-amber-200">{currency.format(summary.openAmount)}</p>
          </div>
          <div className="min-w-0 rounded-xl border border-rose-200 bg-rose-50 p-3 dark:border-rose-900/60 dark:bg-rose-950/40">
            <p className="text-xs text-rose-700 dark:text-rose-300">Vencido</p>
            <p className="break-words text-lg font-bold leading-tight text-rose-800 dark:text-rose-200">{currency.format(summary.overdueAmount)}</p>
          </div>
        </div>

        {/* Filtros */}
        <div className="rounded-xl border border-border/70 bg-background/50 p-3 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
            <div className="flex items-center gap-2">
              <Filter className="h-3.5 w-3.5" />
              Filtros
            </div>
            {(selectedCardId !== 'all' || selectedMonth !== 'all' || selectedStatus !== 'all') && (
              <button
                onClick={() => { setSelectedCardId('all'); setSelectedMonth('all'); setSelectedStatus('all'); }}
                className="text-xs text-sky-600 hover:text-sky-700 hover:underline dark:text-sky-400 dark:hover:text-sky-300"
              >
                Limpar filtros
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={selectedCardId}
              onChange={e => setSelectedCardId(e.target.value)}
              className="h-9 rounded-lg border border-border/70 bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="all">Todos os cartões</option>
              {creditCards.map(card => (
                <option key={card.id} value={card.id}>{getCardName(card)}</option>
              ))}
            </select>

            <select
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
              className="h-9 rounded-lg border border-border/70 bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="all">Todos os meses</option>
              {months.map(m => (
                <option key={m.toISOString()} value={getMonthKey(m)}>
                  {format(m, 'MMMM yyyy', { locale: ptBR })}
                </option>
              ))}
            </select>

            <div className="flex gap-1">
              {(['all', 'paid', 'pending', 'overdue', 'due-soon'] as const).map(status => (
                <button
                  key={status}
                  onClick={() => setSelectedStatus(status)}
                  className={cn(
                    'h-9 rounded-lg px-3 text-xs font-medium transition-colors',
                    selectedStatus === status
                      ? status === 'all' ? 'bg-sky-600 text-white'
                        : status === 'paid' ? 'bg-emerald-600 text-white'
                        : status === 'pending' ? 'bg-amber-600 text-white'
                        : status === 'overdue' ? 'bg-rose-600 text-white'
                        : 'bg-sky-600 text-white'
                      : 'bg-background text-muted-foreground border border-border/70 hover:bg-accent'
                  )}
                >
                  {status === 'all' ? 'Todas'
                    : status === 'paid' ? 'Pagas'
                    : status === 'pending' ? 'Pendentes'
                    : status === 'overdue' ? 'Vencidas'
                    : 'Vence breve'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredBillsData.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/70 bg-background/40 py-12 text-center">
            <ReceiptText className="mb-3 h-8 w-8 text-muted-foreground/60" />
            <p className="text-sm font-medium text-muted-foreground">Nenhuma fatura encontrada com os filtros selecionados.</p>
            <button
              onClick={() => { setSelectedCardId('all'); setSelectedMonth('all'); setSelectedStatus('all'); }}
              className="mt-2 text-xs text-sky-600 hover:text-sky-700 hover:underline dark:text-sky-400 dark:hover:text-sky-300"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
        <div className="space-y-2">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-foreground">Resumo das faturas do ano</p>
              <p className="text-xs text-muted-foreground">Previsto (Previsões) vs Realizado (Todas Transações) por cartão.</p>
            </div>
            <Badge variant="outline">{currentMonth.getFullYear()}</Badge>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6">
            {monthSummaries.map((item) => (
              <div
                key={item.month.toISOString()}
                className={cn(
                  'min-w-0 rounded-lg border border-border/70 bg-background/60 px-3 py-2',
                  item.overdue > 0 && 'border-rose-300 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/20'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold capitalize text-muted-foreground">
                    {format(item.month, 'MMM/yy', { locale: ptBR })}
                  </span>
                  <span className={cn(
                    'h-2 w-2 rounded-full',
                    item.overdue > 0 ? 'bg-rose-500' : item.open > 0 ? 'bg-amber-500' : item.count > 0 ? 'bg-emerald-500' : 'bg-muted'
                  )} />
                </div>
                <div className="mt-1 space-y-1.5">
                  {item.cards.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground">Sem faturas</p>
                  ) : (
                    item.cards.map(card => (
                      <div key={card.cardId} className="space-y-0.5">
                        <div className="flex items-center gap-1">
                          <BankLogo logoKey={card.logoKey} photoUrl={card.photoUrl} className="h-3 w-3" />
                          <span className="text-[10px] font-medium text-muted-foreground truncate">{card.cardName}</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span className="text-sky-600 dark:text-sky-400">Prev: {currency.format(card.forecasted)}</span>
                          <span className="text-emerald-600 dark:text-emerald-400">Real: {currency.format(card.actual)}</span>
                        </div>
                      </div>
                    ))
                  )}
                  {item.cards.length > 1 && (
                    <div className="border-t border-border/40 pt-1 mt-1">
                      <div className="flex justify-between text-[11px] font-semibold">
                        <span className="text-sky-700 dark:text-sky-300">Prev: {currency.format(item.forecastedTotal)}</span>
                        <span className="text-emerald-700 dark:text-emerald-300">Real: {currency.format(item.actualTotal)}</span>
                      </div>
                    </div>
                  )}
                </div>
                {item.open > 0 && (
                  <p className="mt-1 text-[10px] text-amber-600 dark:text-amber-400">
                    {currency.format(item.open)} em aberto
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
        )}

        {/* Totalizador por cartão */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-foreground">Total por cartão no ano</p>
              <p className="text-xs text-muted-foreground">Faturas agrupadas por cartão de crédito.</p>
            </div>
            <Badge variant="outline">{currentMonth.getFullYear()}</Badge>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cardAnnualTotals.map(({ card, total, paid, open, billCount }) => (
              <div
                key={card.id}
                className="rounded-xl border border-border/70 bg-background/60 p-4"
              >
                <div className="flex items-center gap-3 mb-3">
                  <BankLogo
                    logoKey={card.logoKey}
                    photoUrl={card.photoUrl}
                    className="h-6 w-6"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground truncate">
                      {getCardName(card)}
                    </p>
                    <p className="text-xs text-muted-foreground">{billCount} fatura{billCount === 1 ? '' : 's'}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Total</span>
                    <span className="text-base font-bold">{currency.format(total)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">Pago</span>
                    <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">{currency.format(paid)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-amber-600 dark:text-amber-400">Em aberto</span>
                    <span className="text-sm font-semibold text-amber-700 dark:text-amber-300">{currency.format(open)}</span>
                  </div>
                </div>
                <div className="mt-3">
                  <Progress
                    value={total > 0 ? Math.round((paid / total) * 100) : 0}
                    className="h-1.5 bg-muted"
                    indicatorClassName="bg-emerald-500"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {total > 0 ? Math.round((paid / total) * 100) : 0}% pago
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {summary.nextOpenBill && (
          <div className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200">
            <CalendarDays className="h-4 w-4 shrink-0" />
            <span>
              Próxima fatura aberta: {getCardName(summary.nextOpenBill.card)} em {format(summary.nextOpenBill.dueDate, 'dd/MM/yyyy')}.
            </span>
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-3">
        {currentAndFutureBills.map((bill) => {
          const openAmount = bill.pendingAmount + bill.forecastedAmount;

          return (
            <div
              key={`${bill.card.id}-${bill.month.toISOString()}`}
              className={cn(
                'rounded-xl border bg-background/80 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md',
                bill.status === 'paid' && 'border-emerald-200 dark:border-emerald-900/60',
                bill.status === 'overdue' && 'border-destructive/50 bg-destructive/5',
                bill.status === 'due-soon' && 'border-amber-300 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/20',
                bill.status === 'pending' && 'border-border/80'
              )}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="rounded-lg border bg-background p-2">
                    <BankLogo
                      logoKey={bill.card.logoKey}
                      photoUrl={bill.card.photoUrl}
                      className="h-7 w-7"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-foreground">
                        {getCardName(bill.card)}
                      </p>
                      <span className="text-xs text-muted-foreground">({getCardFlag(bill.card)})</span>
                      {getStatusBadge(bill)}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        {getStatusIcon(bill.status)}
                        Vence em {format(bill.dueDate, 'dd/MM/yyyy')}
                      </span>
                      <span className="capitalize">Fatura de {format(bill.month, 'MMMM yyyy', { locale: ptBR })}</span>
                    </div>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs text-muted-foreground">Total da fatura</p>
                  <p className="text-2xl font-bold text-foreground">{currency.format(bill.totalAmount)}</p>
                  <p className={cn('text-xs font-medium', openAmount > 0 ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300')}>
                    {openAmount > 0 ? `${currency.format(openAmount)} em aberto` : 'Quitada'}
                  </p>
                  {bill.pendingAmount > 0 || bill.forecastedAmount > 0 ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2 h-8 gap-1.5 border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:border-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-950/50"
                      onClick={() => handleToggleBillStatus(bill, true)}
                      disabled={togglingBill === `${bill.card.id}-${bill.month.toISOString()}`}
                    >
                      <ToggleRight className="h-3.5 w-3.5" />
                      {togglingBill === `${bill.card.id}-${bill.month.toISOString()}` ? 'Atualizando...' : 'Pagar'}
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2 h-8 gap-1.5 border-amber-300 text-amber-700 hover:bg-amber-50 hover:text-amber-800 dark:border-amber-700 dark:text-amber-400 dark:hover:bg-amber-950/50"
                      onClick={() => handleToggleBillStatus(bill, false)}
                      disabled={togglingBill === `${bill.card.id}-${bill.month.toISOString()}`}
                    >
                      <ToggleLeft className="h-3.5 w-3.5" />
                      {togglingBill === `${bill.card.id}-${bill.month.toISOString()}` ? 'Atualizando...' : 'Reabrir'}
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Progresso de pagamento</span>
                  <span>{bill.paymentProgress}%</span>
                </div>
                <Progress
                  value={bill.paymentProgress}
                  className="h-2 bg-muted"
                  indicatorClassName={cn(
                    bill.status === 'paid' ? 'bg-emerald-500' : 'bg-sky-600'
                  )}
                />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Pago
                  </div>
                  <p className="mt-1 font-bold text-emerald-900 dark:text-emerald-100">{currency.format(bill.paidAmount)}</p>
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/60 dark:bg-amber-950/30">
                  <div className="flex items-center gap-2 text-xs font-medium text-amber-700 dark:text-amber-300">
                    <Clock3 className="h-3.5 w-3.5" />
                    Pendente
                  </div>
                  <p className="mt-1 font-bold text-amber-900 dark:text-amber-100">{currency.format(bill.pendingAmount)}</p>
                </div>
                <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 dark:border-sky-900/60 dark:bg-sky-950/30">
                  <div className="flex items-center gap-2 text-xs font-medium text-sky-700 dark:text-sky-300">
                    <CreditCardIcon className="h-3.5 w-3.5" />
                    Previsto
                  </div>
                  <p className="mt-1 font-bold text-sky-900 dark:text-sky-100">{currency.format(bill.forecastedAmount)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
