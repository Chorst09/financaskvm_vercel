import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    
    console.log('💾 [BACKUP BY EMAIL] Exportando dados para:', email);
    
    if (!email) {
      return NextResponse.json({ 
        error: 'Email não fornecido' 
      }, { status: 400 });
    }

    // Buscar usuário pelo email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
      }
    });

    if (!user) {
      return NextResponse.json({ 
        error: 'Usuário não encontrado' 
      }, { status: 404 });
    }

    const userId = user.id;
    console.log('👤 [BACKUP BY EMAIL] User ID:', userId);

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
      goalContributionsRaw,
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
      prisma.financialGoalContribution.findMany({ where: { userId } }),
      prisma.scheduledMaintenance.findMany({ where: { userId } }),
      prisma.renovation.findMany({ where: { userId } }),
      prisma.renovationExpense.findMany({ where: { userId } }),
      prisma.supplier.findMany({ where: { userId } }),
      prisma.material.findMany({ where: { userId } }),
      prisma.simulatedRoute.findMany({ where: { userId } }),
      prisma.travel.findMany({ where: { userId } })
    ]);

    console.log('📊 [BACKUP BY EMAIL] Dados encontrados:');
    console.log('   - bankAccounts:', bankAccounts.length);
    console.log('   - creditCards:', creditCards.length);
    console.log('   - vehicles:', vehicles.length);
    console.log('   - forecasts:', forecasts.length);
    console.log('   - transactions:', transactions.length);
    console.log('   - vehicleExpenses:', vehicleExpenses.length);
    console.log('   - categories:', categories.length);

    // Criar backup completo
    const backup = {
      metadata: {
        exportDate: new Date().toISOString(),
        userId,
        userEmail: email,
        userName: user.name,
        version: '3.0',
        source: 'backup-by-email'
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
        goalContributions: goalContributionsRaw.length,
        scheduledMaintenances: scheduledMaintenances.length,
        renovations: renovations.length,
        renovationExpenses: renovationExpenses.length,
        suppliers: suppliers.length,
        materials: materials.length,
        simulatedRoutes: simulatedRoutes.length,
        travels: travels.length
      },
      transactions,
      bankAccounts,
      creditCards,
      forecastItems: forecasts,
      vehicles,
      vehicleExpenses,
      scheduledMaintenances,
      financialGoals,
      categories,
      investments,
      renovations,
      renovationExpenses,
      suppliers,
      materials,
      simulatedRoutes,
      travels,
      goalContributions: goalContributionsRaw.map(c => ({
        id: c.id,
        goalId: c.goalId,
        date: c.date,
        description: c.description,
        amount: c.type === 'withdrawal' ? -Math.abs(c.amount) : Math.abs(c.amount),
      })),
      customCategories: categories,
      fixedIncomeAssets: [],
      variableIncomeAssets: [],
      travelEvents: travels,
      cashFlowEntries: []
    };

    console.log('✅ [BACKUP BY EMAIL] Backup criado:', backup.stats);

    // Retornar como JSON para download
    const date = new Date().toISOString().split('T')[0];
    return new NextResponse(JSON.stringify(backup, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="financas-zen-backup-${date}.json"`
      }
    });

  } catch (error) {
    console.error('❌ [BACKUP BY EMAIL] Erro:', error);
    return NextResponse.json({
      error: 'Erro ao criar backup',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
