import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const userId = '923832c5-9db1-40ca-9137-8ec7ba3c2303';

    const [vehicles, expenses, transactions] = await Promise.all([
      prisma.vehicle.count({ where: { userId } }),
      prisma.vehicleExpense.count({ where: { userId } }),
      prisma.transaction.count({ where: { userId } })
    ]);

    return NextResponse.json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      counts: {
        vehicles,
        expenses,
        transactions
      }
    });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Erro'
    }, { status: 500 });
  }
}
