import { executeD1, queryD1All } from '@/lib/d1-client';

type BackupStats = {
  bankAccounts: number;
  creditCards: number;
  vehicles: number;
  forecasts: number;
  transactions: number;
  vehicleExpenses: number;
  categories: number;
  investments: number;
  financialGoals: number;
  goalContributions: number;
  scheduledMaintenances: number;
  renovations: number;
  renovationExpenses: number;
  suppliers: number;
  materials: number;
  simulatedRoutes: number;
  travels: number;
};

const DEFAULT_STATS: BackupStats = {
  bankAccounts: 0,
  creditCards: 0,
  vehicles: 0,
  forecasts: 0,
  transactions: 0,
  vehicleExpenses: 0,
  categories: 0,
  investments: 0,
  financialGoals: 0,
  goalContributions: 0,
  scheduledMaintenances: 0,
  renovations: 0,
  renovationExpenses: 0,
  suppliers: 0,
  materials: 0,
  simulatedRoutes: 0,
  travels: 0,
};

function asArray<T = any>(value: any): T[] {
  return Array.isArray(value) ? value : [];
}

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

function toBoolInt(value: any): number {
  return value ? 1 : 0;
}

async function insertOrReplace(table: string, payload: Record<string, any>) {
  const entries = Object.entries(payload).filter(([, v]) => v !== undefined);
  if (entries.length === 0) return;

  const quoteIdentifier = (value: string) => `"${value.replace(/"/g, '""')}"`;

  const cols = entries.map(([k]) => k);
  const quotedCols = cols.map(quoteIdentifier);
  const quotedTable = quoteIdentifier(table);
  const values = entries.map(([, v]) => (typeof v === 'boolean' ? (v ? 1 : 0) : v));
  const placeholders = cols.map(() => '?').join(', ');

  const result = await executeD1(
    `INSERT OR REPLACE INTO ${quotedTable} (${quotedCols.join(', ')}) VALUES (${placeholders})`,
    values
  );

  if (!result.success) {
    throw new Error(result.error || `Erro ao inserir em ${table}`);
  }
}

export async function fetchUserBackupCollections(userId: string) {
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
    travels,
  ] = await Promise.all([
    queryD1All(`SELECT * FROM bank_accounts WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM credit_cards WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM vehicles WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM forecast_items WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM transactions WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM vehicle_expenses WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM categories WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM investments WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM financial_goals WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM financial_goal_contributions WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM scheduled_maintenances WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM renovations WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM renovation_expenses WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM suppliers WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM materials WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM simulated_routes WHERE userId = ?`, [userId]),
    queryD1All(`SELECT * FROM travels WHERE userId = ?`, [userId]),
  ]);

  const stats: BackupStats = {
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
    travels: travels.length,
  };

  return {
    stats,
    raw: {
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
      travels,
    },
  };
}

export async function buildUserBackup(userId: string, userEmail: string | null, source: string, userName?: string | null) {
  const { stats, raw } = await fetchUserBackupCollections(userId);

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
    transactions: raw.transactions,
    bankAccounts: raw.bankAccounts,
    creditCards: raw.creditCards,
    forecastItems: raw.forecasts,
    vehicles: raw.vehicles,
    vehicleExpenses: raw.vehicleExpenses,
    scheduledMaintenances: raw.scheduledMaintenances,
    financialGoals: raw.financialGoals,
    categories: raw.categories,
    investments: raw.investments,
    renovations: raw.renovations,
    renovationExpenses: raw.renovationExpenses,
    suppliers: raw.suppliers,
    materials: raw.materials,
    simulatedRoutes: raw.simulatedRoutes,
    travels: raw.travels,
    goalContributions: raw.goalContributionsRaw.map((c: any) => ({
      id: c.id,
      goalId: c.goalId,
      date: c.date,
      description: c.description,
      amount: c.type === 'withdrawal' ? -Math.abs(Number(c.amount || 0)) : Math.abs(Number(c.amount || 0)),
      type: c.type,
    })),
    customCategories: raw.categories,
    fixedIncomeAssets: [],
    variableIncomeAssets: [],
    travelEvents: raw.travels,
    cashFlowEntries: [],
  };
}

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

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return null;
  }

  return data;
}

async function clearUserData(userId: string) {
  const deleteOrder = [
    'renovation_expenses',
    'vehicle_expenses',
    'scheduled_maintenances',
    'financial_goal_contributions',
    'transactions',
    'forecast_items',
    'cash_flow_projections',
    'renovations',
    'travels',
    'simulated_routes',
    'materials',
    'suppliers',
    'financial_goals',
    'investments',
    'vehicles',
    'credit_cards',
    'bank_accounts',
    'categories',
  ];

  for (const table of deleteOrder) {
    await executeD1(`DELETE FROM ${table} WHERE userId = ?`, [userId]);
  }
}

export async function importBackupData(
  userId: string,
  rawPayload: any,
  options?: { clearExisting?: boolean }
) {
  const data = extractBackupPayload(rawPayload);
  if (!data) {
    throw new Error('Dados de backup não fornecidos');
  }

  if (options?.clearExisting) {
    await clearUserData(userId);
  }

  const stats = { ...DEFAULT_STATS, errors: [] as string[] };

  const categories = asArray(data.categories).length > 0 ? asArray(data.categories) : asArray(data.customCategories);
  const forecasts = asArray(data.forecasts).length > 0 ? asArray(data.forecasts) : asArray(data.forecastItems);
  const travels = asArray(data.travels).length > 0 ? asArray(data.travels) : asArray(data.travelEvents);

  const categoryMap = new Map<string, string>();
  const existingCategories = await queryD1All(`SELECT id, name FROM categories WHERE userId = ?`, [userId]);
  for (const c of existingCategories) {
    categoryMap.set(String(c.name || '').trim().toLowerCase(), c.id);
  }

  for (const category of categories) {
    try {
      const now = new Date().toISOString();
      const id = typeof category.id === 'string' && category.id ? category.id : crypto.randomUUID();
      const name = String(category.name || '').trim();
      if (!name) continue;

      await insertOrReplace('categories', {
        id,
        userId,
        name,
        type: category.type || 'expense',
        color: category.color || '#3b82f6',
        icon: category.icon || 'HelpCircle',
        familyId: category.familyId ?? null,
        createdAt: toIso(category.createdAt) || now,
        updatedAt: toIso(category.updatedAt) || now,
      });

      categoryMap.set(name.toLowerCase(), id);
      stats.categories++;
    } catch (error: any) {
      stats.errors.push(`Categoria: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  for (const account of asArray(data.bankAccounts)) {
    try {
      const now = new Date().toISOString();
      const id = typeof account.id === 'string' && account.id ? account.id : crypto.randomUUID();
      const name = account.name || account.bankName;
      if (!name) continue;
      const accountNumber = account.accountNumber || `imported-${id.slice(0, 12)}`;

      let accountType = account.accountType || 'corrente';
      if (accountType === 'checking') accountType = 'corrente';
      if (accountType === 'savings') accountType = 'poupança';
      if (accountType === 'investment') accountType = 'investimento';

      await insertOrReplace('bank_accounts', {
        id,
        userId,
        name,
        accountNumber,
        agency: account.agency ?? null,
        balance: toNumber(account.balance, 0),
        accountLimit:
          account.accountLimit !== undefined && account.accountLimit !== null
            ? toNumber(account.accountLimit, 0)
            : account.overdraftLimit !== undefined && account.overdraftLimit !== null
              ? toNumber(account.overdraftLimit, 0)
              : null,
        accountType,
        logoKey: account.logoKey ?? null,
        photoUrl: account.photoUrl ?? null,
        familyId: account.familyId ?? null,
        createdAt: toIso(account.createdAt) || now,
        updatedAt: toIso(account.updatedAt) || now,
      });

      stats.bankAccounts++;
    } catch (error: any) {
      stats.errors.push(`Conta Bancária: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  for (const card of asArray(data.creditCards)) {
    try {
      const now = new Date().toISOString();
      const id = typeof card.id === 'string' && card.id ? card.id : crypto.randomUUID();
      const name = card.name || card.bankName;
      if (!name) continue;

      const dueDay = Number(card.dueDay ?? card.dueDateDay ?? 10);
      const closingDay = Number(card.closingDay ?? Math.max(1, dueDay - 5));

      await insertOrReplace('credit_cards', {
        id,
        userId,
        name,
        cardNumber: card.cardNumber || card.cardFlag || `****-${id.slice(0, 4)}`,
        limit: toNumber(card.limit ?? card.creditLimit, 0),
        currentBalance: toNumber(card.currentBalance, 0),
        dueDay,
        closingDay,
        logoKey: card.logoKey ?? null,
        photoUrl: card.photoUrl ?? null,
        familyId: card.familyId ?? null,
        createdAt: toIso(card.createdAt) || now,
        updatedAt: toIso(card.updatedAt) || now,
      });

      stats.creditCards++;
    } catch (error: any) {
      stats.errors.push(`Cartão de Crédito: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  for (const vehicle of asArray(data.vehicles)) {
    try {
      const now = new Date().toISOString();
      const id = typeof vehicle.id === 'string' && vehicle.id ? vehicle.id : crypto.randomUUID();
      const name = String(vehicle.name || '').trim();
      if (!name) continue;

      await insertOrReplace('vehicles', {
        id,
        userId,
        name,
        brand: vehicle.brand || 'Não especificado',
        model: vehicle.model || 'Não especificado',
        year: Number(vehicle.year || new Date().getFullYear()),
        licensePlate: vehicle.licensePlate || vehicle.plate || `IMP-${id.slice(0, 6)}`,
        plate: vehicle.plate || vehicle.licensePlate || null,
        color: vehicle.color ?? null,
        purchaseOdometer:
          vehicle.purchaseOdometer !== undefined && vehicle.purchaseOdometer !== null
            ? Number(vehicle.purchaseOdometer)
            : null,
        photoUrl: vehicle.photoUrl ?? null,
        logoKey: vehicle.logoKey ?? null,
        familyId: vehicle.familyId ?? null,
        createdAt: toIso(vehicle.createdAt) || now,
        updatedAt: toIso(vehicle.updatedAt) || now,
      });

      stats.vehicles++;
    } catch (error: any) {
      stats.errors.push(`Veículo: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  for (const investment of asArray(data.investments)) {
    try {
      const now = new Date().toISOString();
      const id = typeof investment.id === 'string' && investment.id ? investment.id : crypto.randomUUID();
      const purchaseDate = toIso(investment.purchaseDate);
      if (!purchaseDate) continue;

      await insertOrReplace('investments', {
        id,
        userId,
        name: investment.name,
        type: investment.type,
        initialAmount: toNumber(investment.initialAmount, 0),
        currentAmount: toNumber(investment.currentAmount, 0),
        purchaseDate,
        familyId: investment.familyId ?? null,
        createdAt: toIso(investment.createdAt) || now,
        updatedAt: toIso(investment.updatedAt) || now,
      });

      stats.investments++;
    } catch (error: any) {
      stats.errors.push(`Investimento: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  const goalsNeedingBalanceRecalc = new Set<string>();

  for (const goal of asArray(data.financialGoals)) {
    try {
      const now = new Date().toISOString();
      const id = typeof goal.id === 'string' && goal.id ? goal.id : crypto.randomUUID();
      const name = String(goal.name || '').trim();
      if (!name) continue;

      const deadline = toIso(goal.deadline || goal.endDate);
      if (!deadline) continue;

      const hasCurrent = goal.currentAmount !== undefined && goal.currentAmount !== null && goal.currentAmount !== '';
      const currentAmount = hasCurrent ? toNumber(goal.currentAmount, 0) : 0;

      await insertOrReplace('financial_goals', {
        id,
        userId,
        name,
        description: goal.description ?? null,
        targetAmount: toNumber(goal.targetAmount, 0),
        currentAmount,
        startDate: toIso(goal.startDate) || now,
        deadline,
        category: goal.category ?? null,
        priority: Number(goal.priority ?? 3),
        status: goal.status || 'active',
        familyId: goal.familyId ?? null,
        createdAt: toIso(goal.createdAt) || now,
        updatedAt: toIso(goal.updatedAt) || now,
      });

      if (!hasCurrent) {
        goalsNeedingBalanceRecalc.add(id);
      }

      stats.financialGoals++;
    } catch (error: any) {
      stats.errors.push(`Meta Financeira: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  const netByGoalId = new Map<string, number>();

  for (const raw of asArray(data.goalContributions)) {
    try {
      const now = new Date().toISOString();
      const goalId = raw.goalId;
      if (!goalId) continue;

      const rawAmount = toNumber(raw.amount, 0);
      if (!rawAmount) continue;

      const type = raw.type === 'withdrawal' || rawAmount < 0 ? 'withdrawal' : 'contribution';
      const amount = Math.abs(rawAmount);
      const id = typeof raw.id === 'string' && raw.id ? raw.id : crypto.randomUUID();

      await insertOrReplace('financial_goal_contributions', {
        id,
        userId,
        goalId,
        date: toIso(raw.date) || now,
        type,
        amount,
        description: (typeof raw.description === 'string' && raw.description.trim()) || 'Importado',
        familyId: raw.familyId ?? null,
        createdAt: toIso(raw.createdAt) || now,
        updatedAt: toIso(raw.updatedAt) || now,
      });

      netByGoalId.set(goalId, (netByGoalId.get(goalId) || 0) + (type === 'withdrawal' ? -amount : amount));
      stats.goalContributions++;
    } catch (error: any) {
      stats.errors.push(`Transferência de meta: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  for (const goalId of goalsNeedingBalanceRecalc) {
    const net = Math.max(0, netByGoalId.get(goalId) || 0);
    await executeD1(
      `UPDATE financial_goals SET currentAmount = ?, updatedAt = ? WHERE id = ? AND userId = ?`,
      [net, new Date().toISOString(), goalId, userId]
    );
  }

  for (const supplier of asArray(data.suppliers)) {
    try {
      const now = new Date().toISOString();
      await insertOrReplace('suppliers', {
        id: supplier.id || crypto.randomUUID(),
        userId,
        name: supplier.name,
        contact: supplier.contact ?? null,
        phone: supplier.phone ?? null,
        email: supplier.email ?? null,
        address: supplier.address ?? null,
        category: supplier.category ?? null,
        notes: supplier.notes ?? null,
        familyId: supplier.familyId ?? null,
        createdAt: toIso(supplier.createdAt) || now,
        updatedAt: toIso(supplier.updatedAt) || now,
      });
      stats.suppliers++;
    } catch (error: any) {
      stats.errors.push(`Fornecedor: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  for (const material of asArray(data.materials)) {
    try {
      const now = new Date().toISOString();
      await insertOrReplace('materials', {
        id: material.id || crypto.randomUUID(),
        userId,
        name: material.name,
        category: material.category ?? null,
        unit: material.unit ?? null,
        unitPrice: material.unitPrice !== undefined ? toNumber(material.unitPrice, 0) : null,
        supplier: material.supplier ?? null,
        description: material.description ?? null,
        familyId: material.familyId ?? null,
        createdAt: toIso(material.createdAt) || now,
        updatedAt: toIso(material.updatedAt) || now,
      });
      stats.materials++;
    } catch (error: any) {
      stats.errors.push(`Material: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  for (const renovation of asArray(data.renovations)) {
    try {
      const now = new Date().toISOString();
      await insertOrReplace('renovations', {
        id: renovation.id || crypto.randomUUID(),
        userId,
        name: renovation.name,
        description: renovation.description ?? null,
        budget: toNumber(renovation.budget, 0),
        spent: toNumber(renovation.spent, 0),
        status: renovation.status || 'planning',
        startDate: toIso(renovation.startDate),
        endDate: toIso(renovation.endDate),
        familyId: renovation.familyId ?? null,
        createdAt: toIso(renovation.createdAt) || now,
        updatedAt: toIso(renovation.updatedAt) || now,
      });
      stats.renovations++;
    } catch (error: any) {
      stats.errors.push(`Renovação: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  for (const travel of travels) {
    try {
      const now = new Date().toISOString();
      const startDate = toIso(travel.startDate);
      const endDate = toIso(travel.endDate);
      if (!startDate || !endDate) continue;

      await insertOrReplace('travels', {
        id: travel.id || crypto.randomUUID(),
        userId,
        name: travel.name,
        destination: travel.destination,
        budget: toNumber(travel.budget, 0),
        spent: toNumber(travel.spent, 0),
        startDate,
        endDate,
        familyId: travel.familyId ?? null,
        createdAt: toIso(travel.createdAt) || now,
        updatedAt: toIso(travel.updatedAt) || now,
      });
      stats.travels++;
    } catch (error: any) {
      stats.errors.push(`Viagem: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  for (const route of asArray(data.simulatedRoutes)) {
    try {
      const now = new Date().toISOString();
      await insertOrReplace('simulated_routes', {
        id: route.id || crypto.randomUUID(),
        userId,
        name: route.name,
        origin: route.origin,
        destination: route.destination,
        distance: route.distance !== undefined ? toNumber(route.distance, 0) : null,
        estimatedTime: route.estimatedTime !== undefined ? Number(route.estimatedTime) : null,
        fuelCost: route.fuelCost !== undefined ? toNumber(route.fuelCost, 0) : null,
        tollCost: route.tollCost !== undefined ? toNumber(route.tollCost, 0) : null,
        totalCost: route.totalCost !== undefined ? toNumber(route.totalCost, 0) : null,
        notes: route.notes ?? null,
        familyId: route.familyId ?? null,
        createdAt: toIso(route.createdAt) || now,
        updatedAt: toIso(route.updatedAt) || now,
      });
      stats.simulatedRoutes++;
    } catch (error: any) {
      stats.errors.push(`Rota Simulada: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  for (const transaction of asArray(data.transactions)) {
    try {
      const now = new Date().toISOString();
      const date = toIso(transaction.date);
      if (!date) continue;

      let categoryId = transaction.categoryId || null;
      if (!categoryId && transaction.category) {
        categoryId = categoryMap.get(String(transaction.category).trim().toLowerCase()) || null;
      }

      await insertOrReplace('transactions', {
        id: transaction.id || crypto.randomUUID(),
        userId,
        description: transaction.description,
        amount: toNumber(transaction.amount, 0),
        type: transaction.type,
        date,
        status: transaction.status === 'paid' ? 'completed' : transaction.status || 'completed',
        categoryId,
        bankAccountId: transaction.bankAccountId ?? null,
        creditCardId: transaction.creditCardId ?? null,
        familyId: transaction.familyId ?? null,
        createdAt: toIso(transaction.createdAt) || now,
        updatedAt: toIso(transaction.updatedAt) || now,
      });
      stats.transactions++;
    } catch (error: any) {
      stats.errors.push(`Transação: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  for (const forecast of forecasts) {
    try {
      const now = new Date().toISOString();
      const date = toIso(forecast.date);
      if (!date) continue;

      await insertOrReplace('forecast_items', {
        id: forecast.id || crypto.randomUUID(),
        userId,
        description: forecast.description,
        amount: toNumber(forecast.amount, 0),
        type: forecast.type,
        category: forecast.category || 'Sem categoria',
        date,
        dueDate: toIso(forecast.dueDate),
        creditCardId: forecast.creditCardId ?? null,
        explicitBankName: forecast.explicitBankName ?? null,
        bankAccountId: forecast.bankAccountId ?? null,
        isFixed: toBoolInt(forecast.isFixed),
        installmentId: forecast.installmentId ?? null,
        currentInstallment:
          forecast.currentInstallment !== undefined ? Number(forecast.currentInstallment) : null,
        totalInstallments:
          forecast.totalInstallments !== undefined ? Number(forecast.totalInstallments) : null,
        familyId: forecast.familyId ?? null,
        createdAt: toIso(forecast.createdAt) || now,
        updatedAt: toIso(forecast.updatedAt) || now,
      });
      stats.forecasts++;
    } catch (error: any) {
      stats.errors.push(`Previsão: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  const vehicleByPlate = new Map<string, string>();
  const importedVehicles = await queryD1All(`SELECT id, licensePlate FROM vehicles WHERE userId = ?`, [userId]);
  for (const vehicle of importedVehicles) {
    if (vehicle.licensePlate) {
      vehicleByPlate.set(String(vehicle.licensePlate).toLowerCase(), vehicle.id);
    }
  }

  for (const expense of asArray(data.vehicleExpenses)) {
    try {
      const now = new Date().toISOString();
      const date = toIso(expense.date);
      if (!date) continue;

      let vehicleId = expense.vehicleId || null;
      if (!vehicleId && expense.vehicleLicensePlate) {
        vehicleId = vehicleByPlate.get(String(expense.vehicleLicensePlate).toLowerCase()) || null;
      }
      if (!vehicleId) continue;

      await insertOrReplace('vehicle_expenses', {
        id: expense.id || crypto.randomUUID(),
        userId,
        vehicleId,
        description: expense.description,
        amount: toNumber(expense.amount, 0),
        type: expense.type,
        date,
        odometer: expense.odometer !== undefined ? Number(expense.odometer) : null,
        fuelType: expense.fuelType ?? null,
        quantity: expense.quantity !== undefined ? toNumber(expense.quantity, 0) : null,
        pricePerLiter: expense.pricePerLiter !== undefined ? toNumber(expense.pricePerLiter, 0) : null,
        maintenanceType: expense.maintenanceType ?? null,
        station: expense.station ?? null,
        familyId: expense.familyId ?? null,
        createdAt: toIso(expense.createdAt) || now,
        updatedAt: toIso(expense.updatedAt) || now,
      });
      stats.vehicleExpenses++;
    } catch (error: any) {
      stats.errors.push(`Despesa de Veículo: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  for (const maintenance of asArray(data.scheduledMaintenances)) {
    try {
      const now = new Date().toISOString();
      const date = toIso(maintenance.date);
      if (!date || !maintenance.vehicleId) continue;

      await insertOrReplace('scheduled_maintenances', {
        id: maintenance.id || crypto.randomUUID(),
        userId,
        vehicleId: maintenance.vehicleId,
        title: maintenance.title,
        description: maintenance.description ?? null,
        date,
        type: maintenance.type,
        isCompleted: toBoolInt(maintenance.isCompleted),
        familyId: maintenance.familyId ?? null,
        createdAt: toIso(maintenance.createdAt) || now,
        updatedAt: toIso(maintenance.updatedAt) || now,
      });
      stats.scheduledMaintenances++;
    } catch (error: any) {
      stats.errors.push(`Manutenção Agendada: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  for (const expense of asArray(data.renovationExpenses)) {
    try {
      const now = new Date().toISOString();
      const date = toIso(expense.date);
      if (!date || !expense.renovationId) continue;

      await insertOrReplace('renovation_expenses', {
        id: expense.id || crypto.randomUUID(),
        userId,
        renovationId: expense.renovationId,
        description: expense.description,
        amount: toNumber(expense.amount, 0),
        category: expense.category ?? null,
        date,
        supplier: expense.supplier ?? null,
        notes: expense.notes ?? null,
        familyId: expense.familyId ?? null,
        createdAt: toIso(expense.createdAt) || now,
        updatedAt: toIso(expense.updatedAt) || now,
      });
      stats.renovationExpenses++;
    } catch (error: any) {
      stats.errors.push(`Despesa de Renovação: ${error?.message || 'Erro desconhecido'}`);
    }
  }

  return stats;
}
