import { centralPrisma } from '../prisma';
import { getFamilyContext } from './context';
import { withTenantPrisma } from './client';
import { hasFinancialTables, scopeFinancialSql } from './raw-sql';

export async function executeScopedSql(sql: string, params: unknown[], write = false): Promise<any> {
  const execute = (client: any, query: string, values: unknown[]) => write
    ? client.$executeRawUnsafe(query, ...values)
    : client.$queryRawUnsafe(query, ...values);
  if (!hasFinancialTables(sql)) return execute(centralPrisma, sql, params);
  const context = await getFamilyContext();
  if (!context) return execute(centralPrisma, sql, params);
  const scoped = scopeFinancialSql(sql, params, context.schemaName, context.familyId);
  return withTenantPrisma(context.schemaName, client => execute(client, scoped.sql, scoped.params));
}
