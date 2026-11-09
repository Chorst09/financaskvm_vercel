import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { centralPrisma } from '@/lib/prisma';
import { managementError, memberSelect, newMemberSchema, requireMaster } from '@/lib/tenancy/management';
import { TenantAccessError } from '@/lib/tenancy/policy';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requireMaster();
    const { id: familyId } = await params;
    const input = newMemberSchema.parse(await request.json());
    const password = await bcrypt.hash(input.password, 12);
    const member = await centralPrisma.$transaction(async tx => {
      const currentActor = await tx.user.findUnique({ where: { id: actor.id }, select: { role: true, status: true } });
      if (currentActor?.role !== 'admin' || currentActor.status !== 'active') throw new TenantAccessError('Permissão revogada');
      const family = await tx.families.findUniqueOrThrow({ where: { id: familyId } });
      if (family.provisioningStatus !== 'ready') throw new TenantAccessError('Família ainda não provisionada', 409);
      const user = await tx.user.create({ data: { name: input.name, email: input.email, password,
        familyId, familyRole: 'MEMBER', role: 'user', status: 'active', licenseStatus: 'active' }, select: memberSelect });
      await tx.family_members.create({ data: { id: randomUUID(), familyId, userId: user.id, role: 'member', updatedAt: new Date() } });
      return user;
    }, { isolationLevel: 'Serializable' });
    return NextResponse.json(member, { status: 201 });
  } catch (error) { return managementError(error); }
}
