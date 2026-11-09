import type { PrismaClient } from '../../generated/tenant-client';
import { centralPrisma } from '../prisma';
import { assertFamilyAccess, TenantAccessError } from './policy';
import { withTenantPrisma } from './client';

// Internal jobs only: userId must come from a persisted provider mapping, after
// validation of the provider event. Never pass a body/header tenant identifier.
export async function withUserFinancialPrisma<T>(userId: string, action: (client: PrismaClient, familyId: string | null) => Promise<T>) {
  const user = await centralPrisma.user.findUnique({ where: { id: userId },
    select: { status: true, familyId: true, family: true } });
  if (!user || user.status !== 'active') throw new TenantAccessError('Usuário inativo');
  if (!user.familyId) return action(centralPrisma as unknown as PrismaClient, null);
  if (!user.family) throw new TenantAccessError('Família inválida');
  assertFamilyAccess(user.family);
  if (user.family.schemaVersion !== 1) throw new TenantAccessError('Versão do schema familiar incompatível');
  return withTenantPrisma(user.family.schemaName!, client => action(client, user.familyId));
}
