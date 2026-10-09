import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// API de DEBUG - Mostra dados SEM autenticação
// REMOVER DEPOIS DE RESOLVER O PROBLEMA!

export async function GET() {
  try {
    const userId = '923832c5-9db1-40ca-9137-8ec7ba3c2303'; // chorstconsult@gmail.com

    const [vehicles, expenses, history, transactions] = await Promise.all([
      prisma.vehicle.findMany({ where: { userId } }),
      prisma.vehicleExpense.findMany({ 
        where: { userId },
        orderBy: { date: 'desc' },
        take: 50
      }),
      prisma.vehicleHistory.findMany({ where: { userId } }),
      prisma.transaction.findMany({ 
        where: { userId },
        orderBy: { date: 'desc' },
        take: 20
      }),
    ]);

    return NextResponse.json({
      debug: true,
      userId,
      timestamp: new Date().toISOString(),
      data: {
        vehicles: {
          count: vehicles.length,
          items: vehicles
        },
        expenses: {
          count: expenses.length,
          items: expenses
        },
        history: {
          count: history.length,
          items: history
        },
        transactions: {
          count: transactions.length,
          items: transactions
        }
      }
    });
  } catch (error) {
    return NextResponse.json({
      error: true,
      message: error instanceof Error ? error.message : 'Erro desconhecido',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}
