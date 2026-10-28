import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { addDays, differenceInDays, endOfDay, isToday, startOfDay, subDays } from 'date-fns';

import { authOptions } from '@/lib/auth-unified';
import { queryD1All } from '@/lib/d1-client';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const daysAhead = parseInt(searchParams.get('days') || '7', 10);

    const today = startOfDay(new Date());
    const futureDate = endOfDay(addDays(today, daysAhead));

    const dueDateCandidatesRaw = await queryD1All(
      `SELECT
         id,
         description,
         amount,
         type,
         category,
         dueDate,
         paidAt,
         bankAccountId,
         creditCardId
       FROM forecast_items
       WHERE userId = ?
         AND dueDate IS NOT NULL
         AND datetime(dueDate) <= datetime(?)
       ORDER BY datetime(dueDate) ASC`,
      [session.user.id, futureDate.toISOString()]
    );

    const dueDateCandidates = dueDateCandidatesRaw.map((item: any) => ({
      ...item,
      amount: Number(item.amount || 0),
      dueDate: item.dueDate ? new Date(item.dueDate) : null,
    }));

    const minDueDate = dueDateCandidates.reduce<Date | null>((min, item) => {
      if (!item.dueDate) return min;
      if (!min || item.dueDate < min) return item.dueDate;
      return min;
    }, null);

    const completedTransactionsRaw = minDueDate
      ? await queryD1All(
          `SELECT
             t.id,
             t.description,
             t.amount,
             t.type,
             t.date,
             c.name as category_name,
             t.bankAccountId,
             t.creditCardId
           FROM transactions t
           LEFT JOIN categories c ON c.id = t.categoryId
           WHERE t.userId = ?
             AND t.status IN ('completed', 'paid')
             AND datetime(t.date) >= datetime(?)
             AND datetime(t.date) <= datetime(?)`,
          [
            session.user.id,
            subDays(startOfDay(minDueDate), 90).toISOString(),
            endOfDay(addDays(futureDate, 90)).toISOString(),
          ]
        )
      : [];

    const completedTransactions = completedTransactionsRaw.map((tx: any) => ({
      ...tx,
      amount: Number(tx.amount || 0),
      date: new Date(tx.date),
      category: tx.category_name ? { name: tx.category_name } : null,
    }));

    const normalize = (value: string) =>
      value
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const DATE_WINDOW_DAYS = 60;
    const usedTransactionIds = new Set<string>();

    const getTokens = (value: string) =>
      normalize(value)
        .split(/[^a-z0-9]+/g)
        .filter((token) => token.length >= 3)
        .filter((token) => !['com', 'para', 'conta', 'de', 'da', 'do', 'das', 'dos'].includes(token));

    const hasTokenOverlap = (a: string, b: string) => {
      const aTokens = new Set(getTokens(a));
      const bTokens = getTokens(b);
      return bTokens.some((token) => aTokens.has(token));
    };

    const getDateDistance = (txDate: Date, dueDate: Date) =>
      Math.abs(differenceInDays(startOfDay(txDate), dueDate));

    const grouped = new Map<string, (typeof dueDateCandidates)[number][]>();
    for (const item of dueDateCandidates) {
      if (!item.dueDate) continue;
      const dueDateKey = startOfDay(item.dueDate).toISOString();
      const key = [
        item.type,
        normalize(item.category),
        normalize(item.description),
        Math.abs(item.amount).toFixed(2),
        dueDateKey,
        item.bankAccountId || '',
        item.creditCardId || '',
      ].join('|');
      const bucket = grouped.get(key) || [];
      bucket.push(item);
      grouped.set(key, bucket);
    }

    const uniqueDueDates = Array.from(grouped.values()).map((items) => ({
      ...items[0],
      paidAt: items.find((item) => item.paidAt)?.paidAt ?? null,
    }));

    const consumeMatch = (item: (typeof uniqueDueDates)[number]) => {
      if (!item.dueDate) return false;

      const itemCategory = normalize(item.category);
      const itemAmount = Math.abs(item.amount);
      const dueDate = startOfDay(item.dueDate);

      const availableTransactions = completedTransactions.filter((tx) => !usedTransactionIds.has(tx.id));

      const candidates = availableTransactions
        .filter((tx: any) => {
          const sameType = tx.type === item.type;
          const compatiblePaymentDate = getDateDistance(tx.date, dueDate) <= DATE_WINDOW_DAYS;
          const cardCompatible = !item.creditCardId || item.creditCardId === tx.creditCardId;
          const accountCompatible = !item.bankAccountId || item.bankAccountId === tx.bankAccountId;
          if (!sameType || !compatiblePaymentDate || !cardCompatible || !accountCompatible) return false;

          const txCategory = normalize(tx.category?.name || '');
          const sameCategory = txCategory === itemCategory;
          const overlap = hasTokenOverlap(item.description, tx.description);
          return sameCategory || overlap;
        })
        .sort((a: any, b: any) => {
          const dateDelta = getDateDistance(a.date, dueDate) - getDateDistance(b.date, dueDate);
          if (dateDelta !== 0) return dateDelta;
          const aAmountDiff = Math.abs(Math.abs(a.amount) - itemAmount);
          const bAmountDiff = Math.abs(Math.abs(b.amount) - itemAmount);
          return aAmountDiff - bAmountDiff;
        });

      const bestCandidate = candidates[0];
      if (!bestCandidate) return false;

      usedTransactionIds.add(bestCandidate.id);
      return true;
    };

    const openDueDates = uniqueDueDates.filter((item) => {
      const matched = consumeMatch(item);
      return !item.paidAt && !matched;
    });

    const overdueDueDates = openDueDates
      .filter((item) => item.dueDate && new Date(item.dueDate) < today)
      .sort((a, b) => new Date(b.dueDate!).getTime() - new Date(a.dueDate!).getTime())
      .slice(0, 10);

    const upcomingDueDates = openDueDates
      .filter((item) => item.dueDate && new Date(item.dueDate) >= today)
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());

    const alerts = {
      overdue: overdueDueDates.map((item) => ({
        id: item.id,
        description: item.description,
        amount: item.amount,
        type: item.type,
        category: item.category,
        dueDate: item.dueDate,
        daysOverdue: Math.abs(differenceInDays(new Date(item.dueDate!), today)),
        severity: 'critical' as const,
      })),
      today: upcomingDueDates
        .filter((item) => isToday(new Date(item.dueDate!)))
        .map((item) => ({
          id: item.id,
          description: item.description,
          amount: item.amount,
          type: item.type,
          category: item.category,
          dueDate: item.dueDate,
          daysUntilDue: 0,
          severity: 'high' as const,
        })),
      upcoming: upcomingDueDates
        .filter((item) => !isToday(new Date(item.dueDate!)))
        .map((item) => {
          const daysUntil = differenceInDays(new Date(item.dueDate!), today);
          return {
            id: item.id,
            description: item.description,
            amount: item.amount,
            type: item.type,
            category: item.category,
            dueDate: item.dueDate,
            daysUntilDue: daysUntil,
            severity: daysUntil <= 3 ? ('high' as const) : ('medium' as const),
          };
        }),
    };

    const summary = {
      total: alerts.overdue.length + alerts.today.length + alerts.upcoming.length,
      overdue: alerts.overdue.length,
      today: alerts.today.length,
      upcoming: alerts.upcoming.length,
      totalAmount: {
        overdue: alerts.overdue.reduce((sum, item) => sum + Math.abs(item.amount), 0),
        today: alerts.today.reduce((sum, item) => sum + Math.abs(item.amount), 0),
        upcoming: alerts.upcoming.reduce((sum, item) => sum + Math.abs(item.amount), 0),
      },
    };

    return NextResponse.json({ alerts, summary });
  } catch (error) {
    console.error('Erro ao buscar alertas de vencimento (D1):', error);
    return NextResponse.json({ error: 'Erro ao buscar alertas de vencimento' }, { status: 500 });
  }
}
