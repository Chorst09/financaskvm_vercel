/**
 * Sistema de Backup/Restauração para PostgreSQL via Prisma
 * Substitui o backup-d1.ts que usava Cloudflare D1
 */

import { prisma } from '@/lib/prisma';

function toIso(value: any): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

function toNumber(value: any, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function asArray<T = any>(value: any): T[] {
  return Array.isArray(value) ? value : [];
}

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
    customCategories: categories,
    travelEvents: travels,
    fixedIncomeAssets: [],
    variableIncomeAssets: [],
    cashFlowEntries: [],
  };
}

// ============================================================
// IMPORT - Restaurar backup no banco
// ============================================================
export function extractBackupPayload(body: any) {
  const firstPayload =
    body?.data && typeof body.data === 'object' && !Array.isArray(body.data)
      ? body.data
      : body?.backupData && typeof body.backupData === 'object' && !Array.isArray(body.backupData)
        ? body.backupData
        : body;

  const data =
    firstPayload?.data && typeof firstPayload.data === 'object' && !Array.isArray(firstPayload.data)
      ? firstPayload.data
      : firstPayload;

  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  return data;
}

async function clearUserData(userId: string) {
  // Deletar em ordem para respeitar FK
  await prisma.financialPlanBudget.deleteMany({ where: { userId } });
  await prisma.renovationExpense.deleteMany({ where: { userId } });
  await prisma.vehicleExpense.deleteMany({ where: { userId } });
  await prisma.vehicleHistory.deleteMany({ where: { userId } });
  await prisma.scheduledMaintenance.deleteMany({ where: { userId } });
  await prisma.financialGoalContribution.deleteMany({ where: { userId } });
  await prisma.transaction.deleteMany({ where: { userId } });
  await prisma.forecastItem.deleteMany({ where: { userId } });
  await prisma.renovation.deleteMany({ where: { userId } });
  await prisma.travel.deleteMany({ where: { userId } });
  await prisma.simulatedRoute.deleteMany({ where: { userId } });
  await prisma.material.deleteMany({ where: { userId } });
  await prisma.supplier.deleteMany({ where: { userId } });
  await prisma.financialGoal.deleteMany({ where: { userId } });
  await prisma.investment.deleteMany({ where: { userId } });
  await prisma.familyFinancialPlanning.deleteMany({ where: { userId } });
  await prisma.cashFlowProjection.deleteMany({ where: { userId } });
  await prisma.financialPlan.deleteMany({ where: { userId } });
  await prisma.vehicle.deleteMany({ where: { userId } });
  await prisma.creditCard.deleteMany({ where: { userId } });
  await prisma.bankAccount.deleteMany({ where: { userId } });
  await prisma.category.deleteMany({ where: { userId } });
}

export async function importBackupData(
  userId: string,
  rawPayload: any,
  options?: { clearExisting?: boolean }
) {
  const data = extractBackupPayload(rawPayload);
  if (!data) throw new Error('Dados de backup não fornecidos');

  if (options?.clearExisting) {
    await clearUserData(userId);
  }

  const stats: Record<string, number> = {};
  const errors: string[] = [];

  const categories = asArray(data.categories).length > 0
    ? asArray(data.categories)
    : asArray(data.customCategories);

  const forecasts = asArray(data.forecastItems).length > 0
    ? asArray(data.forecastItems)
    : asArray(data.forecasts);

  const travels = asArray(data.travels).length > 0
    ? asArray(data.travels)
    : asArray(data.travelEvents);

  stats.financialPlans = 0;
  for (const item of asArray(data.financialPlans)) {
    try {
      const id = item.id || crypto.randomUUID();
      await prisma.financialPlan.upsert({
        where: { id },
        update: {
          userId,
          name: item.name,
          startMonth: item.startMonth,
          endMonth: item.endMonth || null,
          monthlySavingsTarget: toNumber(item.monthlySavingsTarget),
          status: item.status || 'active',
        },
        create: {
          id,
          userId,
          name: item.name,
          startMonth: item.startMonth,
          endMonth: item.endMonth || null,
          monthlySavingsTarget: toNumber(item.monthlySavingsTarget),
          status: item.status || 'active',
          familyId: item.familyId || null,
        },
      });
      stats.financialPlans++;
    } catch (e: any) { errors.push(`Plano financeiro: ${e.message}`); }
  }

  // Categorias
  stats.categories = 0;
  for (const item of categories) {
    try {
      const id = item.id || crypto.randomUUID();
      await prisma.category.upsert({
        where: { id },
        update: { name: item.name, type: item.type || 'expense', color: item.color || '#3b82f6', icon: item.icon || 'HelpCircle', userId },
        create: { id, userId, name: item.name, type: item.type || 'expense', color: item.color || '#3b82f6', icon: item.icon || 'HelpCircle', familyId: item.familyId || null },
      });
      stats.categories++;
    } catch (e: any) { errors.push(`Categoria: ${e.message}`); }
  }

  stats.financialPlanBudgets = 0;
  for (const item of asArray(data.financialPlanBudgets)) {
    try {
      const id = item.id || crypto.randomUUID();
      await prisma.financialPlanBudget.upsert({
        where: { id },
        update: {
          userId,
          planId: item.planId,
          month: item.month,
          categoryId: item.categoryId,
          plannedAmount: toNumber(item.plannedAmount),
          notes: item.notes || null,
        },
        create: {
          id,
          userId,
          planId: item.planId,
          month: item.month,
          categoryId: item.categoryId,
          plannedAmount: toNumber(item.plannedAmount),
          notes: item.notes || null,
          familyId: item.familyId || null,
        },
      });
      stats.financialPlanBudgets++;
    } catch (e: any) { errors.push(`Orçamento do plano: ${e.message}`); }
  }

  stats.familyFinancialPlannings = 0;
  for (const item of asArray(data.familyFinancialPlannings)) {
    try {
      const id = item.id || crypto.randomUUID();
      await prisma.familyFinancialPlanning.upsert({
        where: { id },
        update: {
          userId,
          name: item.name,
          monthlyNetIncome: toNumber(item.monthlyNetIncome),
          familyComposition: item.familyComposition || '',
          fixedExpenses: toNumber(item.fixedExpenses),
          debts: item.debts || '',
          objectives: asArray<string>(item.objectives),
          riskProfile: item.riskProfile || 'MODERADO',
          report: item.report || {},
        },
        create: {
          id,
          userId,
          name: item.name,
          monthlyNetIncome: toNumber(item.monthlyNetIncome),
          familyComposition: item.familyComposition || '',
          fixedExpenses: toNumber(item.fixedExpenses),
          debts: item.debts || '',
          objectives: asArray<string>(item.objectives),
          riskProfile: item.riskProfile || 'MODERADO',
          report: item.report || {},
          familyId: item.familyId || null,
        },
      });
      stats.familyFinancialPlannings++;
    } catch (e: any) { errors.push(`Planejamento familiar: ${e.message}`); }
  }

  stats.cashFlowProjections = 0;
  for (const item of asArray(data.cashFlowProjections)) {
    try {
      const id = item.id || crypto.randomUUID();
      const date = toIso(item.date);
      if (!date) continue;
      await prisma.cashFlowProjection.upsert({
        where: { id },
        update: {
          userId,
          date: new Date(date),
          projectedBalance: toNumber(item.projectedBalance),
        },
        create: {
          id,
          userId,
          date: new Date(date),
          projectedBalance: toNumber(item.projectedBalance),
          generatedAt: new Date(toIso(item.generatedAt) || new Date().toISOString()),
        },
      });
      stats.cashFlowProjections++;
    } catch (e: any) { errors.push(`Projeção de caixa: ${e.message}`); }
  }

  // Contas bancárias
  stats.bankAccounts = 0;
  for (const item of asArray(data.bankAccounts)) {
    try {
      const id = item.id || crypto.randomUUID();
      const name = item.name || item.bankName;
      if (!name) continue;
      await prisma.bankAccount.upsert({
        where: { id },
        update: { name, accountNumber: item.accountNumber || id.slice(0, 12), balance: toNumber(item.balance), userId },
        create: { id, userId, name, accountNumber: item.accountNumber || id.slice(0, 12), agency: item.agency || null, balance: toNumber(item.balance), accountLimit: item.accountLimit != null ? toNumber(item.accountLimit) : null, accountType: item.accountType || 'corrente', logoKey: item.logoKey || null, photoUrl: item.photoUrl || null, familyId: item.familyId || null },
      });
      stats.bankAccounts++;
    } catch (e: any) { errors.push(`Conta: ${e.message}`); }
  }

  // Cartões de crédito
  stats.creditCards = 0;
  for (const item of asArray(data.creditCards)) {
    try {
      const id = item.id || crypto.randomUUID();
      const name = item.name || item.bankName;
      if (!name) continue;
      await prisma.creditCard.upsert({
        where: { id },
        update: { name, userId },
        create: { id, userId, name, cardNumber: item.cardNumber || item.cardFlag || 'Visa', limit: toNumber(item.limit ?? item.creditLimit), dueDay: Number(item.dueDay ?? 10), closingDay: Number(item.closingDay ?? 5), logoKey: item.logoKey || null, photoUrl: item.photoUrl || null, familyId: item.familyId || null },
      });
      stats.creditCards++;
    } catch (e: any) { errors.push(`Cartão: ${e.message}`); }
  }

  // Veículos
  stats.vehicles = 0;
  for (const item of asArray(data.vehicles)) {
    try {
      const id = item.id || crypto.randomUUID();
      if (!item.name) continue;
      await prisma.vehicle.upsert({
        where: { id },
        update: { name: item.name, userId },
        create: { id, userId, name: item.name, brand: item.brand || 'N/A', model: item.model || 'N/A', year: Number(item.year || new Date().getFullYear()), licensePlate: item.licensePlate || item.plate || `IMP-${id.slice(0, 6)}`, color: item.color || null, purchaseOdometer: item.purchaseOdometer != null ? Number(item.purchaseOdometer) : null, photoUrl: item.photoUrl || null, logoKey: item.logoKey || null, familyId: item.familyId || null },
      });
      stats.vehicles++;
    } catch (e: any) { errors.push(`Veículo: ${e.message}`); }
  }

  stats.vehicleHistory = 0;
  for (const item of asArray(data.vehicleHistory)) {
    try {
      const id = item.id || crypto.randomUUID();
      const eventDate = toIso(item.eventDate || item.date);
      if (!eventDate || !item.vehicleId) continue;
      await prisma.vehicleHistory.upsert({
        where: { id },
        update: {
          userId,
          vehicleId: item.vehicleId,
          eventType: item.eventType || 'other',
          title: item.title || 'Evento importado',
          description: item.description || null,
          eventDate: new Date(eventDate),
          odometer: item.odometer != null ? Number(item.odometer) : null,
          amount: item.amount != null ? toNumber(item.amount) : null,
          location: item.location || null,
          fileDataUri: item.fileDataUri || null,
          fileName: item.fileName || null,
          fileType: item.fileType || null,
        },
        create: {
          id,
          userId,
          vehicleId: item.vehicleId,
          eventType: item.eventType || 'other',
          title: item.title || 'Evento importado',
          description: item.description || null,
          eventDate: new Date(eventDate),
          odometer: item.odometer != null ? Number(item.odometer) : null,
          amount: item.amount != null ? toNumber(item.amount) : null,
          location: item.location || null,
          fileDataUri: item.fileDataUri || null,
          fileName: item.fileName || null,
          fileType: item.fileType || null,
          familyId: item.familyId || null,
        },
      });
      stats.vehicleHistory++;
    } catch (e: any) { errors.push(`Histórico do veículo: ${e.message}`); }
  }

  // Investimentos
  stats.investments = 0;
  for (const item of asArray(data.investments)) {
    try {
      const id = item.id || crypto.randomUUID();
      const purchaseDate = toIso(item.purchaseDate);
      if (!purchaseDate) continue;
      await prisma.investment.upsert({
        where: { id },
        update: { name: item.name, userId },
        create: { id, userId, name: item.name, type: item.type, initialAmount: toNumber(item.initialAmount), currentAmount: toNumber(item.currentAmount), purchaseDate: new Date(purchaseDate), familyId: item.familyId || null },
      });
      stats.investments++;
    } catch (e: any) { errors.push(`Investimento: ${e.message}`); }
  }

  // Metas financeiras
  stats.financialGoals = 0;
  for (const item of asArray(data.financialGoals)) {
    try {
      const id = item.id || crypto.randomUUID();
      if (!item.name) continue;
      const deadline = toIso(item.deadline || item.endDate);
      if (!deadline) continue;
      await prisma.financialGoal.upsert({
        where: { id },
        update: { name: item.name, userId },
        create: { id, userId, name: item.name, description: item.description || null, targetAmount: toNumber(item.targetAmount), currentAmount: toNumber(item.currentAmount), startDate: new Date(toIso(item.startDate) || new Date().toISOString()), deadline: new Date(deadline), category: item.category || null, priority: Number(item.priority ?? 3), status: item.status || 'active', familyId: item.familyId || null },
      });
      stats.financialGoals++;
    } catch (e: any) { errors.push(`Meta: ${e.message}`); }
  }

  // Contribuições de metas
  stats.goalContributions = 0;
  for (const item of asArray(data.goalContributions)) {
    try {
      const id = item.id || crypto.randomUUID();
      if (!item.goalId) continue;
      const rawAmount = toNumber(item.amount);
      if (!rawAmount) continue;
      const type = item.type === 'withdrawal' || rawAmount < 0 ? 'withdrawal' : 'contribution';
      await prisma.financialGoalContribution.upsert({
        where: { id },
        update: { userId },
        create: { id, userId, goalId: item.goalId, date: new Date(toIso(item.date) || new Date().toISOString()), type, amount: Math.abs(rawAmount), description: item.description || 'Importado', familyId: item.familyId || null },
      });
      stats.goalContributions++;
    } catch (e: any) { errors.push(`Contribuição: ${e.message}`); }
  }

  // Transações
  stats.transactions = 0;
  for (const item of asArray(data.transactions)) {
    try {
      const id = item.id || crypto.randomUUID();
      const date = toIso(item.date);
      if (!date) continue;
      await prisma.transaction.upsert({
        where: { id },
        update: { description: item.description, amount: toNumber(item.amount), userId },
        create: { id, userId, description: item.description, amount: toNumber(item.amount), type: item.type, date: new Date(date), status: item.status === 'paid' ? 'completed' : (item.status || 'completed'), categoryId: item.categoryId || null, bankAccountId: item.bankAccountId || null, creditCardId: item.creditCardId || null, familyId: item.familyId || null },
      });
      stats.transactions++;
    } catch (e: any) { errors.push(`Transação: ${e.message}`); }
  }

  // Previsões
  stats.forecasts = 0;
  for (const item of forecasts) {
    try {
      const id = item.id || crypto.randomUUID();
      const date = toIso(item.date);
      if (!date) continue;
      await prisma.forecastItem.upsert({
        where: { id },
        update: { description: item.description, amount: toNumber(item.amount), userId },
        create: { id, userId, description: item.description, amount: toNumber(item.amount), type: item.type, category: item.category || 'Outros', date: new Date(date), dueDate: item.dueDate ? new Date(item.dueDate) : null, creditCardId: item.creditCardId || null, explicitBankName: item.explicitBankName || null, bankAccountId: item.bankAccountId || null, isFixed: Boolean(item.isFixed), installmentId: item.installmentId || null, currentInstallment: item.currentInstallment != null ? Number(item.currentInstallment) : null, totalInstallments: item.totalInstallments != null ? Number(item.totalInstallments) : null, familyId: item.familyId || null },
      });
      stats.forecasts++;
    } catch (e: any) { errors.push(`Previsão: ${e.message}`); }
  }

  // Gastos de veículos
  stats.vehicleExpenses = 0;
  for (const item of asArray(data.vehicleExpenses)) {
    try {
      const id = item.id || crypto.randomUUID();
      const date = toIso(item.date);
      if (!date || !item.vehicleId) continue;
      const type = item.type || item.expenseType || 'other';
      const quantity = item.quantity ?? item.liters;
      await prisma.vehicleExpense.upsert({
        where: { id },
        update: { userId, vehicleId: item.vehicleId, description: item.description || 'Despesa importada', amount: toNumber(item.amount), type, date: new Date(date), odometer: item.odometer != null ? Number(item.odometer) : null, fuelType: item.fuelType || null, quantity: quantity != null ? toNumber(quantity) : null, pricePerLiter: item.pricePerLiter != null ? toNumber(item.pricePerLiter) : null, maintenanceType: item.maintenanceType || null, station: item.station || null, fileDataUri: item.fileDataUri || null, fileName: item.fileName || null, fileType: item.fileType || null },
        create: { id, userId, vehicleId: item.vehicleId, description: item.description || 'Despesa importada', amount: toNumber(item.amount), type, date: new Date(date), odometer: item.odometer != null ? Number(item.odometer) : null, fuelType: item.fuelType || null, quantity: quantity != null ? toNumber(quantity) : null, pricePerLiter: item.pricePerLiter != null ? toNumber(item.pricePerLiter) : null, maintenanceType: item.maintenanceType || null, station: item.station || null, fileDataUri: item.fileDataUri || null, fileName: item.fileName || null, fileType: item.fileType || null, familyId: item.familyId || null },
      });
      stats.vehicleExpenses++;
    } catch (e: any) { errors.push(`Gasto veículo: ${e.message}`); }
  }

  // Manutenções agendadas
  stats.scheduledMaintenances = 0;
  for (const item of asArray(data.scheduledMaintenances)) {
    try {
      const id = item.id || crypto.randomUUID();
      const date = toIso(item.date);
      if (!date || !item.vehicleId) continue;
      await prisma.scheduledMaintenance.upsert({
        where: { id },
        update: { userId },
        create: { id, userId, vehicleId: item.vehicleId, title: item.title, description: item.description || null, date: new Date(date), type: item.type, isCompleted: Boolean(item.isCompleted), familyId: item.familyId || null },
      });
      stats.scheduledMaintenances++;
    } catch (e: any) { errors.push(`Manutenção: ${e.message}`); }
  }

  // Renovações
  stats.renovations = 0;
  for (const item of asArray(data.renovations)) {
    try {
      const id = item.id || crypto.randomUUID();
      await prisma.renovation.upsert({
        where: { id },
        update: { userId },
        create: { id, userId, name: item.name, description: item.description || null, budget: toNumber(item.budget), spent: toNumber(item.spent), status: item.status || 'planning', startDate: item.startDate ? new Date(item.startDate) : null, endDate: item.endDate ? new Date(item.endDate) : null, familyId: item.familyId || null },
      });
      stats.renovations++;
    } catch (e: any) { errors.push(`Renovação: ${e.message}`); }
  }

  // Fornecedores
  stats.suppliers = 0;
  for (const item of asArray(data.suppliers)) {
    try {
      const id = item.id || crypto.randomUUID();
      await prisma.supplier.upsert({
        where: { id },
        update: { userId },
        create: { id, userId, name: item.name, contact: item.contact || null, phone: item.phone || null, email: item.email || null, address: item.address || null, category: item.category || null, notes: item.notes || null, familyId: item.familyId || null },
      });
      stats.suppliers++;
    } catch (e: any) { errors.push(`Fornecedor: ${e.message}`); }
  }

  // Materiais
  stats.materials = 0;
  for (const item of asArray(data.materials)) {
    try {
      const id = item.id || crypto.randomUUID();
      await prisma.material.upsert({
        where: { id },
        update: { userId },
        create: { id, userId, name: item.name, category: item.category || null, unit: item.unit || null, unitPrice: item.unitPrice != null ? toNumber(item.unitPrice) : null, supplier: item.supplier || null, description: item.description || null, familyId: item.familyId || null },
      });
      stats.materials++;
    } catch (e: any) { errors.push(`Material: ${e.message}`); }
  }

  // Viagens
  stats.travels = 0;
  for (const item of travels) {
    try {
      const id = item.id || crypto.randomUUID();
      const startDate = toIso(item.startDate);
      const endDate = toIso(item.endDate);
      if (!startDate || !endDate) continue;
      await prisma.travel.upsert({
        where: { id },
        update: { userId },
        create: { id, userId, name: item.name, destination: item.destination, budget: toNumber(item.budget), spent: toNumber(item.spent), startDate: new Date(startDate), endDate: new Date(endDate), familyId: item.familyId || null },
      });
      stats.travels++;
    } catch (e: any) { errors.push(`Viagem: ${e.message}`); }
  }

  // Rotas simuladas
  stats.simulatedRoutes = 0;
  for (const item of asArray(data.simulatedRoutes)) {
    try {
      const id = item.id || crypto.randomUUID();
      await prisma.simulatedRoute.upsert({
        where: { id },
        update: { userId },
        create: { id, userId, name: item.name, origin: item.origin, destination: item.destination, distance: item.distance != null ? toNumber(item.distance) : null, estimatedTime: item.estimatedTime != null ? Number(item.estimatedTime) : null, fuelCost: item.fuelCost != null ? toNumber(item.fuelCost) : null, tollCost: item.tollCost != null ? toNumber(item.tollCost) : null, totalCost: item.totalCost != null ? toNumber(item.totalCost) : null, notes: item.notes || null, familyId: item.familyId || null },
      });
      stats.simulatedRoutes++;
    } catch (e: any) { errors.push(`Rota: ${e.message}`); }
  }

  if (errors.length > 0) {
    console.warn('[BACKUP IMPORT] Erros durante importação:', errors.slice(0, 10));
  }

  return { ...stats, errors };
}
