import { getServerSession } from 'next-auth';
import { Prisma } from '@prisma/client';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authOptions } from '../auth-unified';
import { centralPrisma } from '../prisma';
import { TenantAccessError } from './policy';

// MASTER is the existing global platform role `admin`, never familyRole ADMIN.
export async function requireMaster() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new TenantAccessError('Não autenticado', 401);
  const actor = await centralPrisma.user.findUnique({ where: { id: session.user.id },
    select: { id: true, role: true, status: true } });
  if (!actor || actor.role !== 'admin' || actor.status !== 'active') {
    throw new TenantAccessError('Acesso exclusivo do MASTER do sistema');
  }
  return actor;
}

export const memberSelect = { id: true, name: true, email: true, familyRole: true, status: true, createdAt: true } as const;
export const familySelect = {
  id: true, name: true, planStatus: true, planExpiresAt: true,
  provisioningStatus: true, createdAt: true, updatedAt: true,
  tenantUsers: { select: memberSelect, orderBy: { createdAt: 'asc' as const } },
} as const;

export const newMemberSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().transform(value => value.toLowerCase()),
  password: z.string().min(8).refine(value => Buffer.byteLength(value, 'utf8') <= 72, 'Senha excede 72 bytes'),
}).strict();

export function managementError(error: unknown) {
  if (error instanceof TenantAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
  if (error instanceof z.ZodError) return NextResponse.json({ error: error.errors[0]?.message || 'Dados inválidos' }, { status: 400 });
  if (error instanceof SyntaxError) return NextResponse.json({ error: 'JSON inválido' }, { status: 400 });
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') return NextResponse.json({ error: 'Email já cadastrado' }, { status: 409 });
    if (error.code === 'P2025') return NextResponse.json({ error: 'Registro não encontrado' }, { status: 404 });
    if (error.code === 'P2034') return NextResponse.json({ error: 'Os dados foram atualizados. Recarregue e tente novamente.' }, { status: 409 });
  }
  console.error('Falha na gestão familiar', error);
  return NextResponse.json({ error: 'Não foi possível concluir a operação' }, { status: 500 });
}
