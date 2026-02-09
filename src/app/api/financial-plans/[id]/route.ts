import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const monthSchema = z
  .string()
  .regex(/^\d{4}-\d{2}$/, 'Formato inválido. Use YYYY-MM');

const planStatusSchema = z.enum(['draft', 'active', 'archived']);

const updatePlanSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  startMonth: monthSchema.optional(),
  endMonth: monthSchema.optional().nullable(),
  monthlySavingsTarget: z.number().min(0).optional(),
  status: planStatusSchema.optional(),
});

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = params;

    const plan = await prisma.financialPlan.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    return NextResponse.json(plan);
  } catch (error) {
    console.error('Erro ao buscar plano financeiro:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = params;
    const body = await request.json();
    const validated = updatePlanSchema.parse(body);

    const current = await prisma.financialPlan.findFirst({
      where: { id, userId: session.user.id },
      select: { startMonth: true, endMonth: true },
    });

    if (!current) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    const nextStart = validated.startMonth ?? current.startMonth;
    const nextEnd =
      validated.endMonth === undefined ? current.endMonth : validated.endMonth ?? null;

    if (nextEnd && nextEnd < nextStart) {
      return NextResponse.json(
        { error: 'endMonth deve ser maior ou igual a startMonth' },
        { status: 400 }
      );
    }

    const plan = await prisma.financialPlan.update({
      where: { id },
      data: {
        name: validated.name,
        startMonth: validated.startMonth,
        endMonth: validated.endMonth === undefined ? undefined : validated.endMonth,
        monthlySavingsTarget: validated.monthlySavingsTarget,
        status: validated.status,
      },
    });

    return NextResponse.json(plan);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Erro ao atualizar plano financeiro:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = params;

    const plan = await prisma.financialPlan.findFirst({
      where: { id, userId: session.user.id },
      select: { id: true },
    });

    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    await prisma.financialPlan.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar plano financeiro:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
