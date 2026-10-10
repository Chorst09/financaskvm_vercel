import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/api-session';

const monthSchema = z.string().regex(/^\d{4}-\d{2}$/, 'Formato inválido. Use YYYY-MM');

const createPlanSchema = z.object({
  name: z.string().min(2).max(120),
  startMonth: monthSchema,
  endMonth: monthSchema.optional(),
  monthlySavingsTarget: z.number().min(0).optional().default(0),
  status: z.enum(['draft', 'active', 'archived']).optional().default('active'),
});

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const plans = await prisma.financialPlan.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json(plans);
  } catch (error) {
    console.error('Erro ao buscar planos financeiros:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validated = createPlanSchema.parse(body);

    if (validated.endMonth && validated.endMonth < validated.startMonth) {
      return NextResponse.json(
        { error: 'endMonth deve ser maior ou igual a startMonth' },
        { status: 400 }
      );
    }

    const plan = await prisma.financialPlan.create({
      data: {
        userId: user.id,
        name: validated.name,
        startMonth: validated.startMonth,
        endMonth: validated.endMonth || null,
        monthlySavingsTarget: validated.monthlySavingsTarget,
        status: validated.status,
      },
    });

    return NextResponse.json(plan, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar plano financeiro:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
