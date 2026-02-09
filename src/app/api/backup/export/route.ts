import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 [BACKUP] Iniciando exportação...');
    console.log('🔍 [BACKUP] Request URL:', request.url);
    console.log('🔍 [BACKUP] Request headers:', Object.fromEntries(request.headers.entries()));
    
    const session = await getServerSession(authOptions);
    
    console.log('🔐 [BACKUP] Sessão:', session ? 'Encontrada' : 'Não encontrada');
    console.log('🔐 [BACKUP] Sessão completa:', JSON.stringify(session, null, 2));
    
    if (!session || !session.user) {
      console.log('❌ [BACKUP] Não autenticado - sessão não encontrada');
      return NextResponse.json({ 
        error: 'Não autenticado',
        message: 'Você precisa estar logado para fazer backup. Faça login e tente novamente.',
        debug: {
          hasSession: !!session,
          hasUser: !!(session?.user)
        }
      }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const userEmail = session.user.email;
    
    console.log('👤 [BACKUP] User Email:', userEmail);
    console.log('👤 [BACKUP] User ID:', userId);
    console.log('👤 [BACKUP] User object:', JSON.stringify(session.user, null, 2));
    
    if (!userId) {
      console.log('❌ [BACKUP] Sessão inválida - userId não encontrado');
      console.log('❌ [BACKUP] Session.user:', session.user);
      return NextResponse.json({ 
        error: 'Sessão inválida',
        message: 'Sua sessão está corrompida. Faça logout e login novamente.',
        debug: {
          userEmail,
          userId,
          sessionUser: session.user
        }
      }, { status: 401 });
    }

    console.log('💾 [BACKUP] Exportando dados para:', userEmail);
    console.log('👤 [BACKUP] User ID da sessão:', userId);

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

    console.log('📊 [BACKUP] Dados encontrados:');
    console.log('   - bankAccounts:', bankAccounts.length);
    console.log('   - creditCards:', creditCards.length);
    console.log('   - vehicles:', vehicles.length);
    console.log('   - forecasts:', forecasts.length);
    console.log('   - transactions:', transactions.length);
    console.log('   - vehicleExpenses:', vehicleExpenses.length);
    console.log('   - categories:', categories.length);

    // Criar backup completo com estrutura compatível
    const backup = {
      metadata: {
        exportDate: new Date().toISOString(),
        userId,
        userEmail,
        version: '3.0',
        source: 'database-direct'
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
      // Dados no formato raiz para compatibilidade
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
      // Campos vazios para compatibilidade com formato antigo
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

    console.log('✅ [BACKUP] Backup criado:', backup.stats);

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
    console.error('❌ [BACKUP] Erro:', error);
    return NextResponse.json({
      error: 'Erro ao criar backup',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
