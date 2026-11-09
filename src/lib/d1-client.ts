/**
 * D1 Client - PostgreSQL Adapter
 * Substitui o cliente Cloudflare D1 por execução direta no PostgreSQL via Prisma
 * Mantém a mesma interface para compatibilidade com todas as APIs existentes
 */

import { prisma } from '@/lib/prisma';
import { executeScopedSql } from '@/lib/tenancy/raw-query';

interface D1QueryResult {
  success: boolean;
  results?: any[];
  meta?: {
    changes?: number;
    last_row_id?: number;
    changed_db?: boolean;
  };
  error?: string;
}

interface D1ExecuteResult {
  success: boolean;
  changes?: number;
  error?: string;
}

// Colunas camelCase que precisam de aspas no PostgreSQL
const CAMEL_CASE_COLUMNS = [
  // User/Auth
  'userId', 'familyId', 'categoryId', 'bankAccountId', 'creditCardId',
  'vehicleId', 'goalId', 'planId', 'renovationId', 'supplierId',
  'materialId', 'routeId', 'travelId', 'installmentId', 'parentId',
  'licenseStatus', 'licenseExpiry', 'trialEndsAt', 'emailVerified',
  'googleDriveConnected', 'resetToken', 'resetTokenExpiry',
  // Timestamps
  'createdAt', 'updatedAt', 'deletedAt', 'paidAt',
  'startDate', 'endDate', 'dueDate', 'purchaseDate',
  'lastServiceDate', 'nextServiceDate', 'lastUpdate',
  'maturityDate', 'investmentDate', 'redemptionDate',
  'recurrenceEndDate', 'targetDate', 'contributionDay',
  // Bank accounts
  'accountNumber', 'accountType', 'accountLimit', 'currentBalance',
  'bankName', 'logoKey',
  // Credit cards
  'cardNumber', 'cardFlag', 'creditLimit', 'dueDay', 'closingDay',
  'billingDay', 'dueDateDay',
  // Vehicles
  'licensePlate', 'fuelType', 'purchasePrice', 'purchaseOdometer',
  'currentMileage', 'photoUrl',
  // Vehicle expenses
  'pricePerLiter', 'expenseType', 'maintenanceType', 'serviceType',
  'mileageAtService', 'nextServiceMileage', 'estimatedCost',
  'actualCost', 'serviceProvider',
  // Vehicle history
  'eventType', 'eventDate', 'fileDataUri', 'fileName', 'fileType',
  // Transactions/Forecast
  'isFixed', 'isPaid', 'isActive', 'isDefault', 'isRecurring',
  'totalInstallments', 'currentInstallment', 'installmentGroupId',
  'installmentId', 'explicitBankName',
  'forecastType', 'recurrenceType', 'recurrenceInterval',
  'originalAmount', 'exchangeRate', 'foreignCurrency', 'foreignAmount',
  'paymentMethod', 'receiptUrl',
  // Licenses/Plans
  'displayName', 'durationDays', 'licenseKey', 'autoRenew',
  'paymentStatus', 'paymentAmount', 'paymentDate',
  // Goals/Plans
  'targetAmount', 'currentAmount', 'monthlyContribution', 'autoContribute',
  'totalBudget', 'spentAmount', 'remainingAmount',
  'plannedAmount',
  // Family/Financial planning
  'monthlyNetIncome', 'familyComposition', 'fixedExpenses', 'riskProfile',
  'startMonth', 'endMonth', 'monthlySavingsTarget',
  // Investments
  'initialAmount', 'assetType', 'ticker', 'quantity', 'averagePrice',
  'currentPrice', 'totalValue', 'profitLoss', 'profitLossPercent',
  'dividendYield', 'interestRate', 'indexType',
  // Misc
  'transactionsCount',
];

const SQL_IDENTIFIER_CHARS = 'A-Za-z0-9_"';

// Strings que representam datas/datetimes ISO-8601. O SQLite (D1) é dinamicamente
// tipado, mas o PostgreSQL é estrito: enviar uma string para uma coluna timestamp
// gera erro 42804/42883. Convertendo para Date, o Prisma envia o parâmetro já
// tipado como timestamp.
const ISO_DATE_PARAM_REGEX = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

function coerceDateParams(params: any[]): any[] {
  return params.map((param) => {
    if (typeof param === 'string' && ISO_DATE_PARAM_REGEX.test(param)) {
      const parsed = new Date(param);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed;
      }
    }
    return param;
  });
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Converte SQL estilo SQLite/D1 para PostgreSQL
 * Coloca aspas duplas em colunas camelCase para preservar case
 */
function convertSqlToPostgres(sql: string, params: any[]): { sql: string; params: any[] } {
  let pgSql = sql;
  let paramIndex = 1;

  // 1. Substituir ? por $1, $2, etc.
  pgSql = pgSql.replace(/\?/g, () => `$${paramIndex++}`);

  // 2. Converter datetime() ANTES de adicionar aspas
  // Substitui ORDER BY datetime(col) por ORDER BY col
  pgSql = pgSql.replace(/ORDER\s+BY\s+datetime\(([^)]+)\)/gi, (_, inner) => {
    return `ORDER BY ${inner.trim()}`;
  });
  // Substitui datetime() em WHERE/comparações
  pgSql = pgSql.replace(/datetime\(([^)]+)\)/gi, (_, inner) => {
    const trimmed = inner.trim();
    if (trimmed === "'now'" || trimmed === 'now') return 'NOW()';
    return trimmed; // No PostgreSQL, colunas timestamp já são comparáveis diretamente
  });

  // 3. Converter sqlite_master e PRAGMA
  pgSql = pgSql.replace(/sqlite_master/gi, "information_schema.tables WHERE table_schema='public' --");
  pgSql = pgSql.replace(/PRAGMA table_info\((\w+)\)/gi,
    "SELECT column_name as name FROM information_schema.columns WHERE table_name='$1'");

  // 4. Converter INSERT OR REPLACE / INSERT OR IGNORE
  pgSql = pgSql.replace(/INSERT OR REPLACE INTO/gi, 'INSERT INTO');
  pgSql = pgSql.replace(/INSERT OR IGNORE INTO/gi, 'INSERT INTO');

  // 5. Colocar aspas em colunas camelCase (com ou sem alias de tabela)
  for (const col of CAMEL_CASE_COLUMNS) {
    const escapedCol = escapeRegExp(col);

    // Com alias: alias.coluna -> alias."coluna" (não seguido de aspas)
    const regexWithAlias = new RegExp(`(\\b[a-zA-Z_][a-zA-Z0-9_]*)\\.${escapedCol}(?![${SQL_IDENTIFIER_CHARS}])`, 'g');
    pgSql = pgSql.replace(regexWithAlias, `$1."${col}"`);

    // Sem alias: palavra isolada (não precedida por ponto ou aspas)
    const regexNoAlias = new RegExp(`(?<![.${SQL_IDENTIFIER_CHARS}])${escapedCol}(?![${SQL_IDENTIFIER_CHARS}])`, 'g');
    pgSql = pgSql.replace(regexNoAlias, `"${col}"`);
  }

  return { sql: pgSql, params };
}

/**
 * Executar query genérica no PostgreSQL
 */
export async function queryD1(
  sql: string,
  params?: any[]
): Promise<D1QueryResult> {
  try {
    const { sql: pgSql, params: pgParams } = convertSqlToPostgres(sql, coerceDateParams(params || []));

    const results = await executeScopedSql(pgSql, pgParams) as any[];

    // Converter BigInt para Number (PostgreSQL COUNT retorna BigInt)
    const serialized = JSON.parse(JSON.stringify(results, (_, value) =>
      typeof value === 'bigint' ? Number(value) : value
    ));

    return {
      success: true,
      results: Array.isArray(serialized) ? serialized : [],
      meta: { changes: serialized?.length || 0 },
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error('[D1-PG] Query error:', errorMsg, '\nSQL:', sql.substring(0, 200));
    return {
      success: false,
      error: errorMsg,
    };
  }
}

/**
 * Executar query e retornar primeira linha
 */
export async function queryD1One(
  sql: string,
  params?: any[]
): Promise<any | null> {
  const result = await queryD1(sql, params);
  if (!result.success) {
    throw new Error(result.error);
  }
  return result.results?.[0] || null;
}

/**
 * Executar query e retornar todas as linhas
 */
export async function queryD1All(
  sql: string,
  params?: any[]
): Promise<any[]> {
  const result = await queryD1(sql, params);
  if (!result.success) {
    throw new Error(result.error);
  }
  return result.results || [];
}

/**
 * Executar query de escrita (INSERT, UPDATE, DELETE)
 */
export async function executeD1(
  sql: string,
  params?: any[]
): Promise<D1ExecuteResult> {
  try {
    const { sql: pgSql, params: pgParams } = convertSqlToPostgres(sql, coerceDateParams(params || []));
    await executeScopedSql(pgSql, pgParams, true);
    return { success: true, changes: 1 };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error('[D1-PG] Execute error:', errorMsg, '\nSQL:', sql.substring(0, 200));
    return { success: false, error: errorMsg };
  }
}

/**
 * Verificar conexão com banco
 */
export async function testD1Connection(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1 as test`;
    return true;
  } catch {
    return false;
  }
}

/**
 * Listar todas as tabelas
 */
export async function listD1Tables(): Promise<string[]> {
  try {
    const result = await prisma.$queryRaw`
      SELECT table_name as name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    ` as any[];
    return result.map((row) => row.name);
  } catch {
    return [];
  }
}

/**
 * Obter informações de uma tabela
 */
export async function getD1TableInfo(tableName: string): Promise<any[]> {
  try {
    return await prisma.$queryRawUnsafe(
      `SELECT column_name as name, data_type as type 
       FROM information_schema.columns 
       WHERE table_name = $1 AND table_schema = 'public'`,
      tableName
    ) as any[];
  } catch {
    return [];
  }
}

/**
 * Contar registros em uma tabela
 */
export async function countD1Records(tableName: string): Promise<number> {
  try {
    const result = await prisma.$queryRawUnsafe(
      `SELECT COUNT(*) as count FROM "${tableName}"`
    ) as any[];
    return Number(result?.[0]?.count) || 0;
  } catch {
    return 0;
  }
}
