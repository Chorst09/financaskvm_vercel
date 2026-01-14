import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { startOfDay, endOfDay, addDays, isBefore, isToday, differenceInDays } from 'date-fns';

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

    // Buscar previsões com vencimento próximo
    const upcomingDueDates = await prisma.forecastItem.findMany({
      where: {
        userId: session.user.id,
        dueDate: {
          gte: today,
          lte: futureDate,
        }
      },
      orderBy: {
        dueDate: 'asc'
      }
    }).catch(err => {
      console.error('Erro ao buscar previsões próximas:', err);
      return [];
    });

    // Buscar previsões vencidas
    const overdueDueDates = await prisma.forecastItem.findMany({
      where: {
        userId: session.user.id,
        dueDate: {
          lt: today,
        }
      },
      orderBy: {
        dueDate: 'desc'
      },
      take: 10 // Limitar a 10 mais recentes
    }).catch(err => {
      console.error('Erro ao buscar previsões vencidas:', err);
      return [];
    });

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
