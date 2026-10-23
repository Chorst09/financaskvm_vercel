import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1One } from '@/lib/d1-client';
import { generateFamilyFinancialPlanningReport } from '@/lib/family-financial-planning';

const riskProfileSchema = z.enum(['CONSERVADOR', 'MODERADO', 'ARROJADO']);

const objectivesSchema = z
  .array(z.string().min(1).max(120))
  .min(1, 'Informe ao menos 1 objetivo')
  .transform((arr) => arr.map((s) => s.trim()).filter(Boolean));

const updatePlanningSchema = z.object({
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

async function getPlanning(id: string, userId: string) {
  return queryD1One(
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
     WHERE id = ? AND userId = ?
     LIMIT 1`,
    [id, userId]
  );
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const item = await getPlanning(id, session.user.id);

    if (!item) {
      return NextResponse.json({ error: 'Não encontrado' }, { status: 404 });
    }

    return NextResponse.json(mapPlanningRow(item));
  } catch (error) {
    console.error('Erro ao buscar planejamento familiar (D1):', error);
    return internalServerError(error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const existing = await getPlanning(id, session.user.id);
    if (!existing) {
      return NextResponse.json({ error: 'Não encontrado' }, { status: 404 });
    }

    const body = await request.json();
    const validated = updatePlanningSchema.parse(body);

    const report = generateFamilyFinancialPlanningReport({
      monthlyNetIncome: validated.monthlyNetIncome,
      familyComposition: validated.familyComposition,
      fixedExpenses: validated.fixedExpenses,
      debts: validated.debts,
      objectives: validated.objectives,
      riskProfile: validated.riskProfile,
    });

    const updated = await executeD1(
      `UPDATE family_financial_plannings
       SET
         name = ?,
         monthlyNetIncome = ?,
         familyComposition = ?,
         fixedExpenses = ?,
         debts = ?,
         objectives = ?,
         riskProfile = ?,
         report = ?,
         updatedAt = ?
       WHERE id = ? AND userId = ?`,
      [
        validated.name?.trim() || existing.name,
        validated.monthlyNetIncome,
        validated.familyComposition,
        validated.fixedExpenses,
        validated.debts,
        JSON.stringify(validated.objectives),
        validated.riskProfile,
        JSON.stringify(report),
        new Date().toISOString(),
        id,
        session.user.id,
      ]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar planejamento');
    }

    const row = await getPlanning(id, session.user.id);
    return NextResponse.json(mapPlanningRow(row));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao atualizar planejamento familiar (D1):', error);
    return internalServerError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const existing = await getPlanning(id, session.user.id);
    if (!existing) {
      return NextResponse.json({ error: 'Não encontrado' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM family_financial_plannings WHERE id = ? AND userId = ?`,
      [id, session.user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao excluir planejamento');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao excluir planejamento familiar (D1):', error);
    return internalServerError(error);
  }
}
