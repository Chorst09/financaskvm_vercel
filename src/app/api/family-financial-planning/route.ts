import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { generateFamilyFinancialPlanningReport } from '@/lib/family-financial-planning';

const riskProfileSchema = z.enum(['CONSERVADOR', 'MODERADO', 'ARROJADO']);

const objectivesSchema = z
  .array(z.string().min(1).max(120))
  .min(1, 'Informe ao menos 1 objetivo')
  .transform((arr) => arr.map((s) => s.trim()).filter(Boolean));

const createPlanningSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  monthlyNetIncome: z.number().positive('A renda mensal líquida deve ser positiva'),
  familyComposition: z.string().min(2).max(120),
  fixedExpenses: z.number().min(0, 'Os gastos fixos devem ser >= 0'),
  debts: z.string().min(1).max(500),
  objectives: objectivesSchema,
  riskProfile: riskProfileSchema.default('MODERADO'),
});

function internalServerError(error: unknown) {
  return NextResponse.json(
    {
      error: 'Erro interno do servidor',
      details:
        process.env.NODE_ENV !== 'production'
          ? error instanceof Error
            ? error.message
            : String(error)
          : undefined,
    },
    { status: 500 }
  );
}

export async function GET(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const client = (prisma as any).familyFinancialPlanning;
    if (!client) {
      return internalServerError(
        'Prisma Client desatualizado. Rode `prisma generate` e reinicie o servidor.'
      );
    }

    const items = await client.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json(items);
  } catch (error) {
    console.error('Erro ao buscar planejamentos familiares:', error);
    return internalServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const client = (prisma as any).familyFinancialPlanning;
    if (!client) {
      return internalServerError(
        'Prisma Client desatualizado. Rode `prisma generate` e reinicie o servidor.'
      );
    }

    const body = await request.json();
    const validated = createPlanningSchema.parse(body);

    const report = generateFamilyFinancialPlanningReport({
      monthlyNetIncome: validated.monthlyNetIncome,
      familyComposition: validated.familyComposition,
      fixedExpenses: validated.fixedExpenses,
      debts: validated.debts,
      objectives: validated.objectives,
      riskProfile: validated.riskProfile,
    });

    const name =
      validated.name?.trim() ||
      `Planejamento Familiar - ${new Date().toISOString().slice(0, 10)}`;

    const created = await client.create({
      data: {
        userId: session.user.id,
        name,
        monthlyNetIncome: validated.monthlyNetIncome,
        familyComposition: validated.familyComposition,
        fixedExpenses: validated.fixedExpenses,
        debts: validated.debts,
        objectives: validated.objectives,
        riskProfile: validated.riskProfile,
        report: report as any,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Erro ao criar planejamento familiar:', error);
    return internalServerError(error);
  }
}
