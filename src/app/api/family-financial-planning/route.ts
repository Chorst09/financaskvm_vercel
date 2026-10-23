import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';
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

function parseJsonSafe(value: any, fallback: any) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }
  return value;
}

function mapPlanningRow(row: any) {
  return {
    ...row,
    monthlyNetIncome: Number(row.monthlyNetIncome || 0),
    fixedExpenses: Number(row.fixedExpenses || 0),
    objectives: parseJsonSafe(row.objectives, []),
    report: parseJsonSafe(row.report, null),
  };
}

export async function GET(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const items = await queryD1All(
      `SELECT
         id,
         userId,
         name,
         monthlyNetIncome,
         familyComposition,
         fixedExpenses,
         debts,
         objectives,
         riskProfile,
         report,
         createdAt,
         updatedAt
       FROM family_financial_plannings
       WHERE userId = ?
       ORDER BY datetime(updatedAt) DESC`,
      [session.user.id]
    );

    return NextResponse.json(items.map(mapPlanningRow));
  } catch (error) {
    console.error('Erro ao buscar planejamentos familiares (D1):', error);
    return internalServerError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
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

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const created = await executeD1(
      `INSERT INTO family_financial_plannings (
         id, userId, name, monthlyNetIncome, familyComposition, fixedExpenses,
         debts, objectives, riskProfile, report, createdAt, updatedAt
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        session.user.id,
        name,
        validated.monthlyNetIncome,
        validated.familyComposition,
        validated.fixedExpenses,
        validated.debts,
        JSON.stringify(validated.objectives),
        validated.riskProfile,
        JSON.stringify(report),
        now,
        now,
      ]
    );

    if (!created.success) {
      throw new Error(created.error || 'Erro ao criar planejamento');
    }

    const createdRow = await queryD1One(
      `SELECT
         id,
         userId,
         name,
         monthlyNetIncome,
         familyComposition,
         fixedExpenses,
         debts,
         objectives,
         riskProfile,
         report,
         createdAt,
         updatedAt
       FROM family_financial_plannings
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    return NextResponse.json(mapPlanningRow(createdRow), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar planejamento familiar (D1):', error);
    return internalServerError(error);
  }
}
