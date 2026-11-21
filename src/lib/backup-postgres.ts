/**
 * Sistema de Backup/Restauração para PostgreSQL via Prisma
 * Substitui o backup-d1.ts que usava Cloudflare D1
 */

import { prisma } from '@/lib/prisma';

// ============================================================
// EXPORT - Gerar backup completo do usuário
// ============================================================
export async function buildUserBackup(
  userId: string,
  userEmail: string | null,
  source: string,
  userName?: string | null
) {
  const [
    transactions,
    bankAccounts,
    creditCards,
    forecastItems,
    vehicles,
    vehicleExpenses,
    categories,
    investments,
    financialGoals,
    goalContributions,
    scheduledMaintenances,
    renovations,
    renovationExpenses,
    suppliers,
    materials,
    simulatedRoutes,
    travels,
    financialPlans,
    financialPlanBudgets,
    familyFinancialPlannings,
    cashFlowProjections,
    vehicleHistory,
    vehicleFixedCosts,
    planActions,
  ] = await Promise.all([
    prisma.transaction.findMany({ where: { userId } }),
    prisma.bankAccount.findMany({ where: { userId } }),
    prisma.creditCard.findMany({ where: { userId } }),
    prisma.forecastItem.findMany({ where: { userId } }),
    prisma.vehicle.findMany({ where: { userId } }),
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
    prisma.travel.findMany({ where: { userId } }),
    prisma.financialPlan.findMany({ where: { userId } }),
    prisma.financialPlanBudget.findMany({ where: { userId } }),
    prisma.familyFinancialPlanning.findMany({ where: { userId } }),
    prisma.cashFlowProjection.findMany({ where: { userId } }),
    prisma.vehicleHistory.findMany({ where: { userId } }),
    prisma.vehicleFixedCost.findMany({ where: { userId } }),
    prisma.planAction.findMany({ where: { userId } }),
  ]);

  const stats = {
    bankAccounts: bankAccounts.length,
    creditCards: creditCards.length,
    vehicles: vehicles.length,
    forecasts: forecastItems.length,
    transactions: transactions.length,
    vehicleExpenses: vehicleExpenses.length,
    categories: categories.length,
    investments: investments.length,
    financialGoals: financialGoals.length,
    goalContributions: goalContributions.length,
    scheduledMaintenances: scheduledMaintenances.length,
    renovations: renovations.length,
    renovationExpenses: renovationExpenses.length,
    suppliers: suppliers.length,
    materials: materials.length,
    simulatedRoutes: simulatedRoutes.length,
    travels: travels.length,
    financialPlans: financialPlans.length,
    financialPlanBudgets: financialPlanBudgets.length,
    familyFinancialPlannings: familyFinancialPlannings.length,
    cashFlowProjections: cashFlowProjections.length,
    vehicleHistory: vehicleHistory.length,
    vehicleFixedCosts: vehicleFixedCosts.length,
    planActions: planActions.length,
  };

  return {
    metadata: {
      exportDate: new Date().toISOString(),
      userId,
      userEmail,
      userName: userName || undefined,
      version: '3.0',
      source,
    },
    stats,
    transactions,
    bankAccounts,
    creditCards,
    forecastItems,
    vehicles,
    vehicleExpenses,
    scheduledMaintenances,
    financialGoals,
    goalContributions,
    categories,
    investments,
    renovations,
    renovationExpenses,
    suppliers,
    materials,
    simulatedRoutes,
    travels,
    financialPlans,
    financialPlanBudgets,
    familyFinancialPlannings,
    cashFlowProjections,
    vehicleHistory,
    vehicleFixedCosts,
    planActions,
    customCategories: categories,
    travelEvents: travels,
    fixedIncomeAssets: [],
    variableIncomeAssets: [],
    cashFlowEntries: [],
  };
}

// Restore all records atomically in the authenticated destination schema.
export { extractBackupPayload } from './backup-restore';
export async function importBackupData(userId: string, rawPayload: unknown, options?: { clearExisting?: boolean }) {
  const { getFamilyContext } = await import('./tenancy/context');
  const { withTenantPrisma } = await import('./tenancy/client');
  const { centralPrisma } = await import('./prisma');
  const { prepareBackup, restorePreparedBackup } = await import('./backup-restore');
  const context = await getFamilyContext();
  if (context && context.userId !== userId) throw new Error('Destino de restauração inválido');
  const user = await centralPrisma.user.findUniqueOrThrow({ where: { id: userId } });
  if ((user.familyId || null) !== (context?.familyId || null)) throw new Error('Vínculo familiar alterado; tente novamente');
  const target = { userId, familyId: context?.familyId || null };
  const prepared = prepareBackup(rawPayload, target);
  const restore = (client: any) => client.$transaction(async (tx: any) => {
    // Serialize imports for this destination. JSON never chooses the schema.
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${target.familyId || userId}))::text`;
    return restorePreparedBackup(tx, prepared, target, options?.clearExisting);
  }, { maxWait: 10000, timeout: 120000, isolationLevel: 'Serializable' });
  return context ? withTenantPrisma(context.schemaName, restore) : restore(centralPrisma);
}
