import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import { buildUserBackup } from '@/lib/backup-postgres';

export async function GET(_request: NextRequest) {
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

    const backup = await buildUserBackup(userId, userEmail || null, 'google-drive-manual', session.user.name);

    const backupData = {
      transactions: backup.transactions,
      bankAccounts: backup.bankAccounts,
      creditCards: backup.creditCards,
      forecastItems: backup.forecastItems,
      vehicles: backup.vehicles,
      vehicleExpenses: backup.vehicleExpenses,
      scheduledMaintenances: backup.scheduledMaintenances,
      financialGoals: backup.financialGoals,
      goalContributions: backup.goalContributions,
      customCategories: backup.customCategories,
      fixedIncomeAssets: backup.fixedIncomeAssets,
      variableIncomeAssets: backup.variableIncomeAssets,
      travelEvents: backup.travelEvents,
      renovations: backup.renovations,
      renovationExpenses: backup.renovationExpenses,
      suppliers: backup.suppliers,
      materials: backup.materials,
      cashFlowEntries: backup.cashFlowEntries,
      categories: backup.categories,
      investments: backup.investments,
      simulatedRoutes: backup.simulatedRoutes,
      travels: backup.travels,
      financialPlans: backup.financialPlans,
      financialPlanBudgets: backup.financialPlanBudgets,
      familyFinancialPlannings: backup.familyFinancialPlannings,
      cashFlowProjections: backup.cashFlowProjections,
      vehicleHistory: backup.vehicleHistory,
    };

    return NextResponse.json({
      success: true,
      data: backupData,
      stats: backup.stats,
      metadata: backup.metadata,
    });
  } catch (error) {
    console.error('Erro ao preparar backup Google Drive:', error);
    return NextResponse.json(
      {
        error: 'Erro ao preparar dados para backup',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}
