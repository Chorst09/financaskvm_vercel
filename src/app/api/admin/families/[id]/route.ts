import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { centralPrisma } from '@/lib/prisma';
import { familySelect, managementError, requireMaster } from '@/lib/tenancy/management';
import { TenantAccessError } from '@/lib/tenancy/policy';

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  planStatus: z.enum(['TRIAL', 'ACTIVE', 'SUSPENDED', 'EXPIRED']),
  planExpiresAt: z.string().datetime().nullable(),
  updatedAt: z.string().datetime(),
}).strict().refine(value => value.planStatus !== 'TRIAL' || !!value.planExpiresAt, 'Informe o vencimento do período de teste');
type Context = { params: Promise<{ id: string }> };
export async function GET(_request: NextRequest, { params }: Context) {
  try {
    await requireMaster();
    const { id } = await params;
    return NextResponse.json(await centralPrisma.families.findUniqueOrThrow({ where: { id }, select: familySelect }));
  } catch (error) { return managementError(error); }
}
export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    const actor = await requireMaster();
    const { id } = await params;
    const input = schema.parse(await request.json());
    const family = await centralPrisma.$transaction(async tx => {
      const currentActor = await tx.user.findUnique({ where: { id: actor.id }, select: { role: true, status: true } });
      if (currentActor?.role !== 'admin' || currentActor.status !== 'active') throw new TenantAccessError('Permissão revogada');
      const current = await tx.families.findUniqueOrThrow({ where: { id } });
      if (current.provisioningStatus !== 'ready') throw new TenantAccessError('Esta família precisa concluir a migração antes de ser gerenciada', 409);
      const result = await tx.families.updateMany({ where: { id, updatedAt: new Date(input.updatedAt) }, data: {
        name: input.name, planStatus: input.planStatus, planExpiresAt: input.planExpiresAt ? new Date(input.planExpiresAt) : null,
        updatedAt: new Date(),
      } });
      if (!result.count) throw new TenantAccessError('A família foi atualizada por outra sessão. Recarregue os dados.', 409);
      return tx.families.findUniqueOrThrow({ where: { id }, select: familySelect });
    }, { isolationLevel: 'Serializable' });
    return NextResponse.json(family);
  } catch (error) { return managementError(error); }
}
