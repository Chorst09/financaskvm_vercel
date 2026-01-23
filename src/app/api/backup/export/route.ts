import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const userEmail = session.user.email;
    
    if (!userId) {
      return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 });
    }

    console.log('💾 [BACKUP] Exportando dados para:', userEmail);

    // Buscar todos os dados do usuário
    const [
      bankAccounts,
      creditCards,
      vehicles,
      forecasts,
      transactions,
      vehicleExpenses,
      categories,
      investments,
      financialGoals,
      scheduledMaintenances,
      renovations,
      renovationExpenses,
      suppliers,
      materials,
      simulatedRoutes,
      travels
    ] = await Promise.all([
      prisma.bankAccount.findMany({ where: { userId } }),
      prisma.creditCard.findMany({ where: { userId } }),
      prisma.vehicle.findMany({ where: { userId } }),
      prisma.forecastItem.findMany({ where: { userId } }),
      prisma.transaction.findMany({ where: { userId } }),
      prisma.vehicleExpense.findMany({ where: { userId } }),
      prisma.category.findMany({ where: { userId } }),
      prisma.investment.findMany({ where: { userId } }),
      prisma.financialGoal.findMany({ where: { userId } }),
      prisma.scheduledMaintenance.findMany({ where: { userId } }),
      prisma.renovation.findMany({ where: { userId } }),
      prisma.renovationExpense.findMany({ where: { userId } }),
      prisma.supplier.findMany({ where: { userId } }),
      prisma.material.findMany({ where: { userId } }),
      prisma.simulatedRoute.findMany({ where: { userId } }),
      prisma.travel.findMany({ where: { userId } })
    ]);

    // Criar backup completo
    const backup = {
      metadata: {
        exportDate: new Date().toISOString(),
        userId,
        userEmail,
        version: '2.0'
      },
      stats: {
        bankAccounts: bankAccounts.length,
        creditCards: creditCards.length,
        vehicles: vehicles.length,
        forecasts: forecasts.length,
        transactions: transactions.length,
        vehicleExpenses: vehicleExpenses.length,
        categories: categories.length,
        investments: investments.length,
        financialGoals: financialGoals.length,
        scheduledMaintenances: scheduledMaintenances.length,
        renovations: renovations.length,
        renovationExpenses: renovationExpenses.length,
        suppliers: suppliers.length,
        materials: materials.length,
        simulatedRoutes: simulatedRoutes.length,
        travels: travels.length
      },
      data: {
        bankAccounts,
        creditCards,
        vehicles,
        forecasts,
        transactions,
        vehicleExpenses,
        categories,
        investments,
        financialGoals,
        scheduledMaintenances,
        renovations,
        renovationExpenses,
        suppliers,
        materials,
        simulatedRoutes,
        travels
      }
    };

    console.log('✅ [BACKUP] Backup criado:', backup.stats);

    // Retornar como JSON para download
    return new NextResponse(JSON.stringify(backup, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="backup-financaszen-${new Date().toISOString().split('T')[0]}.json"`
      }
    });

  } catch (error) {
    console.error('❌ [BACKUP] Erro:', error);
    return NextResponse.json({
      error: 'Erro ao criar backup',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
