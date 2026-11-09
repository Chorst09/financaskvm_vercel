import { centralPrisma } from '../prisma';
import { TenantAccessError } from './policy';

export async function assertCanManageFamilyPlan(userId: string) {
  const user = await centralPrisma.user.findUnique({ where: { id: userId }, select: { familyId: true, familyRole: true } });
  if (user?.familyId && user.familyRole !== 'ADMIN') {
    throw new TenantAccessError('Somente o administrador da família pode gerenciar o plano');
  }
}

// Called only after an existing payment handler has verified the provider event.
export async function syncFamilyPlanForOwner(userId: string) {
  const user = await centralPrisma.user.findUnique({ where: { id: userId } });
  if (!user?.familyId || user.familyRole !== 'ADMIN') return;
  const planStatus = user.status !== 'active' ? 'SUSPENDED'
    : user.licenseStatus === 'active' ? 'ACTIVE'
    : user.licenseStatus === 'trial' ? 'TRIAL' : 'EXPIRED';
  await centralPrisma.families.update({ where: { id: user.familyId }, data: {
    planStatus,
    planExpiresAt: planStatus === 'TRIAL' ? user.trialEndsAt : user.licenseExpiry,
  } });
}
