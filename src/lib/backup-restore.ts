import { Prisma } from '@prisma/client';

// Parent tables precede their dependants. Reverse this order for deletion.
export const backupTables = [
  ['categories', 'category', 'Category'],
  ['bankAccounts', 'bankAccount', 'BankAccount'],
  ['creditCards', 'creditCard', 'CreditCard'],
  ['vehicles', 'vehicle', 'Vehicle'],
  ['financialGoals', 'financialGoal', 'FinancialGoal'],
  ['financialPlans', 'financialPlan', 'FinancialPlan'],
  ['renovations', 'renovation', 'Renovation'],
  ['suppliers', 'supplier', 'Supplier'],
  ['materials', 'material', 'Material'],
  ['investments', 'investment', 'Investment'],
  ['travels', 'travel', 'Travel'],
  ['simulatedRoutes', 'simulatedRoute', 'SimulatedRoute'],
  ['familyFinancialPlannings', 'familyFinancialPlanning', 'FamilyFinancialPlanning'],
  ['cashFlowProjections', 'cashFlowProjection', 'CashFlowProjection'],
  ['financialPlanBudgets', 'financialPlanBudget', 'FinancialPlanBudget'],
  ['planActions', 'planAction', 'PlanAction'],
  ['goalContributions', 'financialGoalContribution', 'FinancialGoalContribution'],
  ['transactions', 'transaction', 'Transaction'],
  ['forecastItems', 'forecastItem', 'ForecastItem'],
  ['vehicleFixedCosts', 'vehicleFixedCost', 'VehicleFixedCost'],
  ['vehicleExpenses', 'vehicleExpense', 'VehicleExpense'],
  ['vehicleHistory', 'vehicleHistory', 'VehicleHistory'],
  ['scheduledMaintenances', 'scheduledMaintenance', 'ScheduledMaintenance'],
  ['renovationExpenses', 'renovationExpense', 'RenovationExpense'],
] as const;

const aliases: Record<string, string> = {
  customCategories: 'categories', forecasts: 'forecastItems', travelEvents: 'travels',
};
const references = [
  ['transactions', 'categoryId', 'categories'],
  ['transactions', 'bankAccountId', 'bankAccounts'],
  ['transactions', 'creditCardId', 'creditCards'],
  ['forecastItems', 'bankAccountId', 'bankAccounts'],
  ['forecastItems', 'creditCardId', 'creditCards'],
  ['financialPlanBudgets', 'categoryId', 'categories'],
  ['financialPlanBudgets', 'planId', 'financialPlans'],
  ['planActions', 'planId', 'financialPlans'],
  ['goalContributions', 'goalId', 'financialGoals'],
  ['vehicleFixedCosts', 'vehicleId', 'vehicles'],
  ['vehicleExpenses', 'vehicleId', 'vehicles'],
  ['vehicleHistory', 'vehicleId', 'vehicles'],
  ['scheduledMaintenances', 'vehicleId', 'vehicles'],
  ['renovationExpenses', 'renovationId', 'renovations'],
] as const;

type Row = Record<string, any>;
export type RestoreTarget = { userId: string; familyId: string | null };
export type PreparedBackup = Record<string, Row[]>;

export function extractBackupPayload(body: any): Record<string, any> | null {
  let data = body;
  for (let i = 0; i < 3; i++) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    const nested = data.data ?? data.backupData;
    if (!nested) return data;
    data = nested;
  }
  return null;
}

export function prepareBackup(raw: unknown, target: RestoreTarget): PreparedBackup {
  const data = extractBackupPayload(raw);
  if (!data || !backupTables.some(([key]) => Array.isArray(data[key])) &&
      !Object.keys(aliases).some(key => Array.isArray(data[key]))) {
    throw new Error('Arquivo de backup inválido ou sem tabelas reconhecidas');
  }
  const supported = new Set<string>(backupTables.map(([key]) => key));
  for (const [key, value] of Object.entries(data)) {
    if (Array.isArray(value) && value.length && !supported.has(key) && !Object.hasOwn(aliases, key)) {
      throw new Error(`Tabela não suportada no backup: ${key}`);
    }
  }
  const result: PreparedBackup = {};
  for (const [key, , modelName] of backupTables) {
    let source = data[key];
    for (const [alias, canonical] of Object.entries(aliases)) {
      if (canonical !== key || data[alias] === undefined) continue;
      if (!Array.isArray(data[alias])) throw new Error(`Tabela inválida: ${alias}`);
      if (!source || Array.isArray(source) && !source.length) source = data[alias];
      else if (data[alias].length && JSON.stringify(source) !== JSON.stringify(data[alias])) {
        throw new Error(`Tabelas duplicadas com conteúdos diferentes: ${key}/${alias}`);
      }
    }
    if (source !== undefined && !Array.isArray(source)) throw new Error(`Tabela inválida: ${key}`);
    const model = Prisma.dmmf.datamodel.models.find(model => model.name === modelName)!;
    const fields = new Map(model.fields.filter(f => f.kind !== 'object').map(f => [f.name, f]));
    const ids = new Set<string>();
    result[key] = (source || []).map((item: any, index: number) => {
      const label = `${key}[${index}]`;
      if (!item || typeof item !== 'object' || Array.isArray(item) || typeof item.id !== 'string' || !item.id) {
        throw new Error(`Registro sem ID válido: ${label}`);
      }
      if (ids.has(item.id)) throw new Error(`ID duplicado em ${label}`);
      ids.add(item.id);
      const row: Row = {};
      for (const [name, value] of Object.entries(item)) {
        const field = fields.get(name);
        if (!field) throw new Error(`Campo não suportado: ${label}.${name}`);
        if (name === 'userId' || name === 'familyId') continue;
        if (value === null) {
          if (field.isRequired) throw new Error(`Campo obrigatório nulo: ${label}.${name}`);
          row[name] = field.type === 'Json' ? Prisma.DbNull : null;
        } else if (field.type === 'DateTime') {
          if (typeof value !== 'string' || !Number.isFinite(new Date(value).getTime())) {
            throw new Error(`Data inválida: ${label}.${name}`);
          }
          row[name] = new Date(value);
        } else if (field.isList) {
          if (!Array.isArray(value) || value.some(v => typeof v !== 'string')) throw new Error(`Lista inválida: ${label}.${name}`);
          row[name] = value;
        } else if (field.type === 'Float' || field.type === 'Int') {
          if (typeof value !== 'number' || !Number.isFinite(value) || field.type === 'Int' && !Number.isInteger(value)) {
            throw new Error(`Número inválido: ${label}.${name}`);
          }
          row[name] = value;
        } else if (field.type === 'String' || field.type === 'Boolean') {
          if (typeof value !== (field.type === 'String' ? 'string' : 'boolean')) throw new Error(`Tipo inválido: ${label}.${name}`);
          row[name] = value;
        } else if (field.type === 'Json') row[name] = value;
        else throw new Error(`Tipo de campo não suportado: ${label}.${name}`);
      }
      row.userId = target.userId;
      if (fields.has('familyId')) row.familyId = target.familyId;
      for (const field of fields.values()) {
        if (field.isRequired && !field.hasDefaultValue && !field.isUpdatedAt && row[field.name] === undefined) {
          throw new Error(`Campo obrigatório ausente: ${label}.${field.name}`);
        }
      }
      return row;
    });
  }
  if (!Object.values(result).some(rows => rows.length)) throw new Error('Backup vazio; restauração cancelada');
  return result;
}

// Call only inside one interactive transaction, using an explicitly authorized
// user/family client. This function never chooses a schema from the JSON.
export async function restorePreparedBackup(tx: any, data: PreparedBackup, target: RestoreTarget, clearExisting = false) {
  const delegates = new Map<string, string>(backupTables.map(([key, delegate]) => [key, delegate]));
  const saved = new Map<string, Row[]>();
  for (const [key, delegate] of backupTables) {
    const select: Record<string, boolean> = { id: true, userId: true };
    for (const [childKey, field] of references) if (childKey === key) select[field] = true;
    const rows = await tx[delegate].findMany({ select });
    saved.set(key, rows);
    const owners = new Map(rows.map((row: Row) => [row.id, row.userId]));
    for (const row of data[key]) {
      if (owners.has(row.id) && owners.get(row.id) !== target.userId) {
        throw new Error(`Conflito com registro de outro usuário em ${key}`);
      }
    }
  }
  for (const [childKey, field, parentKey] of references) {
    const available = new Set(data[parentKey].map(row => row.id));
    if (!clearExisting) for (const row of saved.get(parentKey)!) {
      if (row.userId === target.userId) available.add(row.id);
    }
    for (const row of data[childKey]) {
      if (row[field] && !available.has(row[field])) throw new Error(`Referência ausente ou de outro usuário: ${childKey}.${field}`);
    }
    if (clearExisting) {
      const removed = new Set(saved.get(parentKey)!.filter(row => row.userId === target.userId).map(row => row.id));
      if (saved.get(childKey)!.some(row => row.userId !== target.userId && removed.has(row[field]))) {
        throw new Error('Limpeza afetaria dados compartilhados de outro usuário; use mesclagem');
      }
    }
  }
  if (clearExisting) for (const [, delegate] of [...backupTables].reverse()) {
    await tx[delegate].deleteMany({ where: { userId: target.userId } });
  }
  const stats: Record<string, number> = {};
  for (const [key] of backupTables) {
    for (const row of data[key]) {
      await tx[delegates.get(key)!].upsert({ where: { id: row.id }, create: row, update: row });
    }
    stats[key === 'forecastItems' ? 'forecasts' : key] = data[key].length;
  }
  return { ...stats, errors: [] as string[] };
}
