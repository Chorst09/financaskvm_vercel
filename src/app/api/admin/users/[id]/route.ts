import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  role: z.enum(['user', 'admin', 'director']).optional(),
  status: z.enum(['active', 'pending', 'suspended', 'rejected']).optional(),
});

const TRIAL_DAYS = 7;

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'admin') {
    return { ok: false as const, response: NextResponse.json({ error: 'Acesso negado' }, { status: 403 }), adminId: '' };
  }
  return { ok: true as const, adminId: (session.user as any).id };
}

async function getStatusUpdateData(userId: string, status: string) {
  const data: {
    status: string;
    trialEndsAt?: Date;
  } = { status };

  if (status !== 'active') {
    return data;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { licenseStatus: true, trialEndsAt: true },
  });

  if (user?.licenseStatus === 'trial' && !user.trialEndsAt) {
    data.trialEndsAt = new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
  }

  return data;
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const { id } = await params;
    const body = await request.json();
    const status = body?.status;
    if (!status) return NextResponse.json({ error: 'Status não fornecido' }, { status: 400 });

    const user = await prisma.user.update({
      where: { id },
      data: await getStatusUpdateData(id, status),
      select: { id: true, name: true, email: true, role: true, status: true, licenseStatus: true, trialEndsAt: true },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const { id } = await params;
    const body = await request.json();
    const validated = updateUserSchema.parse(body);

    const data: any = {};
    if (validated.name) data.name = validated.name;
    if (validated.email) data.email = validated.email.trim().toLowerCase();
    if (validated.role) data.role = validated.role;
    if (validated.status) Object.assign(data, await getStatusUpdateData(id, validated.status));
    if (validated.password) data.password = await bcrypt.hash(validated.password, 10);

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: 'Nenhum campo para atualizar' }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: { id: true, name: true, email: true, role: true, status: true, licenseStatus: true },
    });

    return NextResponse.json(user);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao editar usuário:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const { id } = await params;
    if (id === auth.adminId) {
      return NextResponse.json({ error: 'Não é possível excluir seu próprio usuário' }, { status: 400 });
    }

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao excluir usuário:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
