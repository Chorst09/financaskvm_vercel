import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * Rota para exportar dados para o Google Drive
 * Retorna os dados em formato JSON para serem salvos pelo cliente
 */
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

    console.log('☁️ [GOOGLE DRIVE] Preparando dados para backup:', userEmail);

    // Buscar todos os dados do usuário (mesmas 16 tabelas do backup local)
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

    // Criar estrutura de backup compatível com o formato esperado
    const backupData = {
      // Dados principais
      transactions,
      bankAccounts,
      creditCards,
      forecastItems: forecasts,
      vehicles,
      vehicleExpenses,
      scheduledMaintenances,
      financialGoals,
      
      // Campos vazios para compatibilidade com o tipo BackupData antigo
      goalContributions: goalContributionsRaw.map(c => ({
        id: c.id,
        goalId: c.goalId,
        date: c.date,
        description: c.description,
        amount: c.type === 'withdrawal' ? -Math.abs(c.amount) : Math.abs(c.amount),
      })),
      customCategories: categories, // Mapear categories para customCategories
      fixedIncomeAssets: [],
      variableIncomeAssets: [],
      
      // Novos campos
      travelEvents: travels, // Mapear travels para travelEvents
      renovations,
      renovationExpenses,
      suppliers,
      materials,
      cashFlowEntries: [],
      
      // Campos adicionais que não estão no tipo BackupData mas são úteis
      categories,
      investments,
      simulatedRoutes,
      travels
    };

    const stats = {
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
    };

    console.log('✅ [GOOGLE DRIVE] Dados preparados:', stats);

    return NextResponse.json({
      success: true,
      data: backupData,
      stats,
      metadata: {
        exportDate: new Date().toISOString(),
        userId,
        userEmail,
        version: '2.0',
        source: 'google-drive-manual'
      }
    });

  } catch (error) {
    console.error('❌ [GOOGLE DRIVE] Erro ao preparar dados:', error);
    return NextResponse.json({
      error: 'Erro ao preparar dados para backup',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
