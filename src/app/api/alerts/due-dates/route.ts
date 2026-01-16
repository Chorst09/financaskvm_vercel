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

    // Usar data local sem conversão de timezone
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const futureDate = new Date(today);
    futureDate.setDate(futureDate.getDate() + daysAhead);
    futureDate.setHours(23, 59, 59, 999);

    console.log('🔍 Buscando alertas de vencimento...');
    console.log('   Usuário:', session.user.id);
    console.log('   Hoje:', today.toISOString());
    console.log('   Até:', futureDate.toISOString());
    console.log('   Dias à frente:', daysAhead);

    // Buscar previsões com vencimento próximo (usando date como principal)
    const upcomingDueDates = await prisma.forecastItem.findMany({
      where: {
        userId: session.user.id,
        date: {
          gte: today,
          lte: futureDate,
        }
      },
      orderBy: {
        date: 'asc'
      }
    }).catch(err => {
      console.error('Erro ao buscar previsões próximas:', err);
      return [];
    });

    console.log('📊 Previsões encontradas:', upcomingDueDates.length);
    upcomingDueDates.forEach(item => {
      console.log('   -', item.description, '| Vencimento:', item.date, '| Cartão:', item.creditCardId);
    });

    // Buscar informações dos cartões para as previsões
    const cardIds = [...new Set(upcomingDueDates.map(f => f.creditCardId).filter(Boolean))];
    const cards = cardIds.length > 0 ? await prisma.creditCard.findMany({
      where: {
        id: { in: cardIds as string[] }
      },
      select: {
        id: true,
        name: true,
      }
    }) : [];
    
    const cardMap = new Map(cards.map(c => [c.id, c.name]));

    // Buscar previsões vencidas
    const overdueDueDates = await prisma.forecastItem.findMany({
      where: {
        userId: session.user.id,
        date: {
          lt: today,
        }
      },
      orderBy: {
        date: 'desc'
      },
      take: 10 // Limitar a 10 mais recentes
    }).catch(err => {
      console.error('Erro ao buscar previsões vencidas:', err);
      return [];
    });

    console.log('📊 Previsões vencidas:', overdueDueDates.length);

    // Buscar informações dos cartões para previsões vencidas também
    const overdueCardIds = [...new Set(overdueDueDates.map(f => f.creditCardId).filter(Boolean))];
    if (overdueCardIds.length > 0) {
      const overdueCards = await prisma.creditCard.findMany({
        where: {
          id: { in: overdueCardIds as string[] }
        },
        select: {
          id: true,
          name: true,
        }
      });
      overdueCards.forEach(c => cardMap.set(c.id, c.name));
    }

    // Buscar faturas de cartão próximas do vencimento
    const creditCards = await prisma.creditCard.findMany({
      where: {
        userId: session.user.id,
        dueDay: {
          gte: 1,
          lte: 31
        }
      },
      select: {
        id: true,
        name: true,
        dueDay: true,
        limit: true,
      }
    });

    console.log('💳 Cartões encontrados:', creditCards.length);

    const upcomingCreditCardBills = creditCards
      .map(card => {
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        
        // Calcular próxima data de vencimento
        let dueDate = new Date(currentYear, currentMonth, card.dueDay);
        
        // Se já passou, pegar do próximo mês
        if (dueDate < today) {
          dueDate = new Date(currentYear, currentMonth + 1, card.dueDay);
        }
        
        const daysUntil = differenceInDays(dueDate, today);
        
        console.log(`   Cartão ${card.name}: vence dia ${card.dueDay}, próximo vencimento: ${dueDate.toISOString()}, faltam ${daysUntil} dias`);
        
        // Retornar apenas se estiver dentro do período filtrado
        if (daysUntil >= 0 && daysUntil <= daysAhead) {
          return {
            id: `card-${card.id}`,
            description: `Fatura ${card.name}`,
            amount: 0, // Será calculado depois se necessário
            type: 'expense' as const,
            category: 'Cartão de Crédito',
            dueDate: dueDate.toISOString(),
            daysUntilDue: daysUntil,
            severity: daysUntil === 0 ? 'high' as const : (daysUntil <= 3 ? 'high' as const : 'medium' as const),
            isCardBill: true,
          };
        }
        return null;
      })
      .filter((bill): bill is NonNullable<typeof bill> => bill !== null);

    console.log('💳 Faturas de cartão no período:', upcomingCreditCardBills.length);

    // Categorizar alertas
    const alerts = {
      overdue: overdueDueDates.map(item => {
        return {
          id: item.id,
          description: item.description,
          amount: item.amount,
          type: item.type,
          category: item.category,
          dueDate: item.date,
          daysOverdue: Math.abs(differenceInDays(new Date(item.date), today)),
          severity: 'critical' as const,
          creditCardId: item.creditCardId || undefined,
          creditCardName: item.creditCardId ? cardMap.get(item.creditCardId) : undefined,
        };
      }),
      today: upcomingDueDates
        .filter(item => {
          return isToday(new Date(item.date));
        })
        .map(item => {
          return {
            id: item.id,
            description: item.description,
            amount: item.amount,
            type: item.type,
            category: item.category,
            dueDate: item.date,
            daysUntilDue: 0,
            severity: 'high' as const,
            creditCardId: item.creditCardId || undefined,
            creditCardName: item.creditCardId ? cardMap.get(item.creditCardId) : undefined,
          };
        }),
      upcoming: upcomingDueDates
        .filter(item => {
          return !isToday(new Date(item.date));
        })
        .map(item => {
          const daysUntil = differenceInDays(new Date(item.date), today);
          return {
            id: item.id,
            description: item.description,
            amount: item.amount,
            type: item.type,
            category: item.category,
            dueDate: item.date,
            daysUntilDue: daysUntil,
            severity: daysUntil <= 3 ? 'high' : 'medium' as const,
            creditCardId: item.creditCardId || undefined,
            creditCardName: item.creditCardId ? cardMap.get(item.creditCardId) : undefined,
          };
        }),
      creditCards: upcomingCreditCardBills,
    };

    const summary = {
      total: alerts.overdue.length + alerts.today.length + alerts.upcoming.length + alerts.creditCards.length,
      overdue: alerts.overdue.length,
      today: alerts.today.length,
      upcoming: alerts.upcoming.length,
      creditCards: alerts.creditCards.length,
      totalAmount: {
        overdue: alerts.overdue.reduce((sum, item) => sum + Math.abs(item.amount), 0),
        today: alerts.today.reduce((sum, item) => sum + Math.abs(item.amount), 0),
        upcoming: alerts.upcoming.reduce((sum, item) => sum + Math.abs(item.amount), 0),
        creditCards: alerts.creditCards.reduce((sum, item) => sum + Math.abs(item.amount), 0),
      }
    };

    console.log('📊 Resumo final:');
    console.log('   Total:', summary.total);
    console.log('   Vencidos:', summary.overdue);
    console.log('   Hoje:', summary.today);
    console.log('   Próximos:', summary.upcoming);
    console.log('   Faturas de cartão:', summary.creditCards);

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
