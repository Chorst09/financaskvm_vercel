import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { centralPrisma } from '@/lib/prisma';
import { managementError, memberSelect, requireMaster } from '@/lib/tenancy/management';
import { TenantAccessError } from '@/lib/tenancy/policy';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string; memberId: string }> }) {
  try {
    const actor = await requireMaster();
    const { id: familyId, memberId } = await params;
    const input = z.object({ status: z.enum(['active', 'suspended']) }).strict().parse(await request.json());
    const member = await centralPrisma.$transaction(async tx => {
      const currentActor = await tx.user.findUnique({ where: { id: actor.id }, select: { role: true, status: true } });
      if (currentActor?.role !== 'admin' || currentActor.status !== 'active') throw new TenantAccessError('Permissão revogada');
      const target = await tx.user.findFirstOrThrow({ where: { id: memberId, familyId } });
      if (target.familyRole !== 'MEMBER' || target.role === 'admin') throw new TenantAccessError('O administrador deve ser gerenciado em Gerenciar Usuários');
      return tx.user.update({ where: { id: target.id }, data: { status: input.status }, select: memberSelect });
    }, { isolationLevel: 'Serializable' });
    return NextResponse.json(member);
  } catch (error) { return managementError(error); }
}
