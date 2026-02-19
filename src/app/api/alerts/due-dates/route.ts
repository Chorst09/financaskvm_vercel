import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { startOfDay, endOfDay, addDays, isToday, differenceInDays, subDays } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const daysAhead = parseInt(searchParams.get('days') || '7');

    const today = startOfDay(new Date());
    const futureDate = endOfDay(addDays(today, daysAhead));

    // Buscar todas as previsões com vencimento até a janela desejada
    const dueDateCandidates = await prisma.forecastItem.findMany({
      where: {
        userId: session.user.id,
        dueDate: {
          lte: futureDate,
        }
      },
      orderBy: {
        dueDate: 'asc'
      }
    }).catch(err => {
      console.error('Erro ao buscar previsões com vencimento:', err);
      return [];
    });

    const minDueDate = dueDateCandidates.reduce<Date | null>((min, item) => {
      if (!item.dueDate) return min;
      if (!min || item.dueDate < min) return item.dueDate;
      return min;
    }, null);

    const completedTransactions = minDueDate
      ? await prisma.transaction.findMany({
          where: {
            userId: session.user.id,
            status: { in: ['completed', 'paid'] },
            date: {
              gte: subDays(startOfDay(minDueDate), 90),
              lte: endOfDay(addDays(futureDate, 90)),
            },
          },
          select: {
            id: true,
            description: true,
            amount: true,
            type: true,
            date: true,
            category: { select: { name: true } },
            bankAccountId: true,
            creditCardId: true,
          },
        }).catch(err => {
          console.error('Erro ao buscar transações concluídas para filtro de alertas:', err);
          return [];
        })
      : [];

    const normalize = (value: string) =>
      value
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const STRICT_DATE_WINDOW_DAYS = 15;
    const FLEX_DATE_WINDOW_DAYS = 45;
    const usedTransactionIds = new Set<string>();

    const getTokens = (value: string) =>
      normalize(value)
        .split(/[^a-z0-9]+/g)
        .filter(token => token.length >= 3)
        .filter(token => !['com', 'para', 'conta', 'de', 'da', 'do', 'das', 'dos'].includes(token));

    const hasTokenOverlap = (a: string, b: string) => {
      const aTokens = new Set(getTokens(a));
      const bTokens = getTokens(b);
      return bTokens.some(token => aTokens.has(token));
    };

    const getDateDistance = (txDate: Date, dueDate: Date) =>
      Math.abs(differenceInDays(startOfDay(txDate), dueDate));

    const consumeMatch = (item: (typeof dueDateCandidates)[number]) => {
      if (!item.dueDate) return false;

      const itemDescription = normalize(item.description);
      const itemCategory = normalize(item.category);
      const itemAmount = Math.abs(item.amount);
      const dueDate = startOfDay(item.dueDate);

      const availableTransactions = completedTransactions.filter(tx => !usedTransactionIds.has(tx.id));

      const strictMatch = availableTransactions.find((tx) => {
        const sameType = tx.type === item.type;
        const sameDescription = normalize(tx.description) === itemDescription;
        const sameCategory = normalize(tx.category?.name || '') === itemCategory;
        const sameAmount = Math.abs(Math.abs(tx.amount) - itemAmount) < 0.01;
        const compatiblePaymentDate = getDateDistance(tx.date, dueDate) <= STRICT_DATE_WINDOW_DAYS;

        const cardCompatible = !item.creditCardId || item.creditCardId === tx.creditCardId;
        const accountCompatible = !item.bankAccountId || item.bankAccountId === tx.bankAccountId;

        return (
          sameType &&
          sameDescription &&
          sameCategory &&
          sameAmount &&
          compatiblePaymentDate &&
          cardCompatible &&
          accountCompatible
        );
      });

      if (strictMatch) {
        usedTransactionIds.add(strictMatch.id);
        return true;
      }

      const flexibleCandidates = availableTransactions
        .filter((tx) => {
          const sameType = tx.type === item.type;
          const compatiblePaymentDate = getDateDistance(tx.date, dueDate) <= FLEX_DATE_WINDOW_DAYS;
          const cardCompatible = !item.creditCardId || item.creditCardId === tx.creditCardId;
          const accountCompatible = !item.bankAccountId || item.bankAccountId === tx.bankAccountId;
          if (!sameType || !compatiblePaymentDate || !cardCompatible || !accountCompatible) return false;

          const txCategory = normalize(tx.category?.name || '');
          const sameCategory = txCategory === itemCategory;
          const overlap = hasTokenOverlap(item.description, tx.description);
          if (!sameCategory && !overlap) return false;

          const txAmount = Math.abs(tx.amount);
          const amountDiff = Math.abs(txAmount - itemAmount);
          const amountClose = amountDiff <= Math.max(30, itemAmount * 0.7);

          return amountClose || (sameCategory && overlap);
        })
        .sort((a, b) => getDateDistance(a.date, dueDate) - getDateDistance(b.date, dueDate));

      const bestFlexible = flexibleCandidates[0];
      if (bestFlexible) {
        usedTransactionIds.add(bestFlexible.id);
        return true;
      }

      return false;
    };

    const openDueDates = dueDateCandidates.filter(item => !consumeMatch(item));
    const overdueDueDates = openDueDates
      .filter(item => item.dueDate && new Date(item.dueDate) < today)
      .sort((a, b) => new Date(b.dueDate!).getTime() - new Date(a.dueDate!).getTime())
      .slice(0, 10);
    const upcomingDueDates = openDueDates
      .filter(item => item.dueDate && new Date(item.dueDate) >= today)
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());

    // Categorizar alertas
    const alerts = {
      overdue: overdueDueDates.map(item => ({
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
        .filter(item => isToday(new Date(item.dueDate!)))
        .map(item => ({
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
        .filter(item => !isToday(new Date(item.dueDate!)))
        .map(item => {
          const daysUntil = differenceInDays(new Date(item.dueDate!), today);
          return {
            id: item.id,
            description: item.description,
            amount: item.amount,
            type: item.type,
            category: item.category,
            dueDate: item.dueDate,
            daysUntilDue: daysUntil,
            severity: daysUntil <= 3 ? 'high' : 'medium' as const,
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
      }
    };

    return NextResponse.json({
      alerts,
      summary,
    });
  } catch (error) {
    console.error('Erro ao buscar alertas de vencimento:', error);
    return NextResponse.json({ 
      error: 'Erro ao buscar alertas de vencimento' 
    }, { status: 500 });
  }
}
