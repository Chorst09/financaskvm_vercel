import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const userId = session.user.id;

    // Buscar dados do usuário atual
    const userData = {
      user: {
        id: userId,
        email: session.user.email,
        name: session.user.name
      },
      counts: {
        transactions: await prisma.transaction.count({ where: { userId } }),
        bankAccounts: await prisma.bankAccount.count({ where: { userId } }),
        creditCards: await prisma.creditCard.count({ where: { userId } }),
        forecastItems: await prisma.forecastItem.count({ where: { userId } }),
        categories: await prisma.category.count({ where: { userId } }),
      }
    };

    // Verificar se há dados órfãos (sem userId)
    const orphanData = {
      transactions: await prisma.transaction.count({ 
        where: { 
          OR: [
            { userId: null },
            { userId: '' }
          ]
        }
      }),
      bankAccounts: await prisma.bankAccount.count({ 
        where: { 
          OR: [
            { userId: null },
            { userId: '' }
          ]
        }
      }),
      creditCards: await prisma.creditCard.count({ 
        where: { 
          OR: [
            { userId: null },
            { userId: '' }
          ]
        }
      }),
    };

    // Buscar estatísticas gerais (apenas para admin)
    let globalStats = null;
    if ((session.user as any).role === 'admin') {
      const allUsers = await prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          _count: {
            select: {
              transactions: true,
              bankAccounts: true,
              creditCards: true,
              forecastItems: true
            }
          }
        }
      });

      globalStats = {
        totalUsers: allUsers.length,
        userBreakdown: allUsers.map(user => ({
          id: user.id,
          email: user.email,
          name: user.name,
          counts: user._count
        }))
      };
    }

    return NextResponse.json({
      currentUser: userData,
      orphanData,
      globalStats,
      timestamp: new Date().toISOString(),
      warning: orphanData.transactions > 0 || orphanData.bankAccounts > 0 || orphanData.creditCards > 0 
        ? 'ATENÇÃO: Existem dados órfãos no sistema!' 
        : null
    });

  } catch (error) {
    console.error('Erro ao verificar isolamento:', error);
    return NextResponse.json(
      { error: 'Erro interno' },
      { status: 500 }
    );
  }
}