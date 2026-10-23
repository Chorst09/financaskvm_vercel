import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { addMonths, subMonths } from 'date-fns';
import { z } from 'zod';

import { authOptions } from '@/lib/auth-unified';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';
import { generateFamilyFinancialPlanningReport } from '@/lib/family-financial-planning';

const bodySchema = z
  .object({
    month: z
      .string()
      .regex(/^\d{4}-\d{2}$/)
      .optional(),
    monthsBack: z.number().int().min(1).max(12).optional(),
    name: z.string().min(2).max(120).optional(),
  })
  .optional();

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

function toYM(date: Date) {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  return `${y}-${String(m).padStart(2, '0')}`;
}

function startOfUTCMonthFromYM(ym: string) {
  const [yStr, mStr] = ym.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  return new Date(Date.UTC(y, m - 1, 1, 0, 0, 0, 0));
}

function addUTCMonths(monthStart: Date, months: number) {
  return new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + months, 1, 0, 0, 0, 0));
}

function normalizeText(text: string) {
  return (text || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function isEssentialExpense(categoryOrDescription: string) {
  const t = normalizeText(categoryOrDescription);
  return (
    /(aluguel|condominio|financi|prestac|parcela|iptu)/.test(t) ||
    /(luz|energia|agua|gas|internet|telefone|celular)/.test(t) ||
    /(escola|creche|mensalidade|faculdade)/.test(t) ||
    /(plano de saude|saude|seguro)/.test(t)
  );
}

type AutoInputs = {
  monthlyNetIncome: number;
  fixedExpenses: number;
  familyComposition: string;
  debts: string;
  objectives: string[];
  riskProfile: 'CONSERVADOR' | 'MODERADO' | 'ARROJADO';
  referenceMonth: string;
};

async function computeAutoInputs(
  userId: string,
  options: { month?: string; monthsBack?: number }
): Promise<AutoInputs> {
  const now = new Date();
  const monthsBack = options.monthsBack ?? 3;

  const currentMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
  let referenceMonth = options.month || toYM(now);
  const currentYM = toYM(now);
  const currentStart = startOfUTCMonthFromYM(currentYM);
  const nextStart = addUTCMonths(currentStart, 1);
  const nextYM = toYM(nextStart);

  if (!options.month) {
    const [countCurrentRow, countNextRow] = await Promise.all([
      queryD1One(
        `SELECT COUNT(*) as count FROM forecast_items WHERE userId = ? AND datetime(date) >= datetime(?) AND datetime(date) < datetime(?)`,
        [userId, currentStart.toISOString(), nextStart.toISOString()]
      ),
      queryD1One(
        `SELECT COUNT(*) as count FROM forecast_items WHERE userId = ? AND datetime(date) >= datetime(?) AND datetime(date) < datetime(?)`,
        [userId, nextStart.toISOString(), addUTCMonths(nextStart, 1).toISOString()]
      ),
    ]);

    const countCurrent = Number(countCurrentRow?.count || 0);
    const countNext = Number(countNextRow?.count || 0);

    referenceMonth = countNext > countCurrent ? nextYM : currentYM;
  }

  const forecastMonthStart = startOfUTCMonthFromYM(referenceMonth);
  const txEndExclusive = forecastMonthStart < currentMonthStart ? forecastMonthStart : currentMonthStart;
  const txStartInclusive = addUTCMonths(txEndExclusive, -monthsBack);

  const months: string[] = [];
  for (let i = 0; i < monthsBack; i++) {
    months.push(toYM(addUTCMonths(txStartInclusive, i)));
  }

  const tx = await queryD1All(
    `SELECT
       t.amount,
       t.type,
       t.date,
       t.description,
       c.name as category_name
     FROM transactions t
     LEFT JOIN categories c ON c.id = t.categoryId
     WHERE t.userId = ?
       AND t.status IN ('completed', 'paid')
       AND datetime(t.date) >= datetime(?)
       AND datetime(t.date) < datetime(?)`,
    [userId, txStartInclusive.toISOString(), txEndExclusive.toISOString()]
  );

  const incomeByMonth = new Map<string, number>(months.map((m) => [m, 0]));
  const essentialExpenseByMonth = new Map<string, number>(months.map((m) => [m, 0]));
  const expenseByMonth = new Map<string, number>(months.map((m) => [m, 0]));

  for (const t of tx) {
    const key = toYM(new Date(t.date));
    if (!incomeByMonth.has(key)) continue;

    const amount = Math.abs(Number(t.amount || 0));
    if (t.type === 'income') {
      incomeByMonth.set(key, (incomeByMonth.get(key) || 0) + amount);
      continue;
    }

    if (t.type === 'expense') {
      expenseByMonth.set(key, (expenseByMonth.get(key) || 0) + amount);
    }

    const cat = t.category_name || '';
    const desc = t.description || '';
    if (isEssentialExpense(cat) || isEssentialExpense(desc)) {
      essentialExpenseByMonth.set(key, (essentialExpenseByMonth.get(key) || 0) + amount);
    }
  }

  const avgIncome =
    Array.from(incomeByMonth.values()).reduce((sum, v) => sum + v, 0) / Math.max(1, monthsBack);
  const avgExpense =
    Array.from(expenseByMonth.values()).reduce((sum, v) => sum + v, 0) / Math.max(1, monthsBack);
  const avgEssential =
    Array.from(essentialExpenseByMonth.values()).reduce((sum, v) => sum + v, 0) / Math.max(1, monthsBack);

  const forecastMonthEndExclusive = addUTCMonths(forecastMonthStart, 1);
  const recurrenceWindowStart = addUTCMonths(forecastMonthStart, -3);

  const [forecasts, recurrenceForecasts] = await Promise.all([
    queryD1All(
      `SELECT amount, type, isFixed, category, description, date
       FROM forecast_items
       WHERE userId = ? AND datetime(date) >= datetime(?) AND datetime(date) < datetime(?)`,
      [userId, forecastMonthStart.toISOString(), forecastMonthEndExclusive.toISOString()]
    ),
    queryD1All(
      `SELECT type, category, description, date
       FROM forecast_items
       WHERE userId = ? AND datetime(date) >= datetime(?) AND datetime(date) < datetime(?)`,
      [userId, recurrenceWindowStart.toISOString(), forecastMonthEndExclusive.toISOString()]
    ),
  ]);

  const keyMonths = new Map<string, Set<string>>();
  for (const f of recurrenceForecasts) {
    if (f.type !== 'expense') continue;
    const key = `${normalizeText(f.category || '')}|${normalizeText(f.description || '')}`;
    const ym = toYM(new Date(f.date));
    const set = keyMonths.get(key) || new Set<string>();
    set.add(ym);
    keyMonths.set(key, set);
  }

  const recurringKeys = new Set<string>();
  for (const [key, monthsSet] of keyMonths.entries()) {
    if (monthsSet.size >= 2) recurringKeys.add(key);
  }

  let forecastIncome = 0;
  let forecastFixedExpense = 0;

  for (const f of forecasts) {
    const amount = Math.abs(Number(f.amount || 0));
    if (f.type === 'income') forecastIncome += amount;
    if (
      f.type === 'expense' &&
      (Boolean(f.isFixed) ||
        isEssentialExpense(f.category) ||
        isEssentialExpense(f.description) ||
        recurringKeys.has(`${normalizeText(f.category || '')}|${normalizeText(f.description || '')}`))
    ) {
      forecastFixedExpense += amount;
    }
  }

  const monthlyNetIncome = forecastIncome > 0 ? forecastIncome : avgIncome;
  const fixedExpenses = forecastFixedExpense > 0 ? forecastFixedExpense : avgEssential > 0 ? avgEssential : avgExpense;

  const [cards, accounts] = await Promise.all([
    queryD1All(
      `SELECT name, currentBalance FROM credit_cards WHERE userId = ? AND currentBalance > 0 ORDER BY currentBalance DESC`,
      [userId]
    ),
    queryD1All(
      `SELECT name, balance FROM bank_accounts WHERE userId = ? AND balance < 0 ORDER BY balance ASC`,
      [userId]
    ),
  ]);

  const debtLines: string[] = [];

  for (const c of cards) {
    const currentBalance = Number(c.currentBalance || 0);
    if (currentBalance <= 0) continue;
    debtLines.push(
      `Cartão ${c.name}: saldo aproximado R$ ${currentBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    );
  }

  for (const a of accounts) {
    const balance = Number(a.balance || 0);
    if (balance >= 0) continue;
    debtLines.push(
      `Conta ${a.name}: saldo negativo R$ ${Math.abs(balance).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    );
  }

  const debts = debtLines.length > 0 ? debtLines.join('\n') : 'NENHUMA';

  const [goals, plans, lastPlanning] = await Promise.all([
    queryD1All(
      `SELECT name FROM financial_goals WHERE userId = ? AND status = 'active' ORDER BY datetime(updatedAt) DESC`,
      [userId]
    ),
    queryD1All(
      `SELECT name FROM financial_plans WHERE userId = ? AND status IN ('draft', 'active') ORDER BY datetime(updatedAt) DESC`,
      [userId]
    ),
    queryD1One(
      `SELECT riskProfile, familyComposition
       FROM family_financial_plannings
       WHERE userId = ?
       ORDER BY datetime(updatedAt) DESC
       LIMIT 1`,
      [userId]
    ),
  ]);

  const objSet = new Set<string>();
  for (const g of goals) objSet.add(String(g.name || '').trim());
  for (const p of plans) objSet.add(String(p.name || '').trim());

  const objectives = Array.from(objSet).filter(Boolean);
  if (objectives.length === 0) objectives.push('Reserva de emergência');

  const riskProfile =
    (lastPlanning?.riskProfile as AutoInputs['riskProfile'] | undefined) || 'MODERADO';
  const familyComposition = lastPlanning?.familyComposition || 'FAMÍLIA';

  return {
    monthlyNetIncome,
    fixedExpenses,
    familyComposition,
    debts,
    objectives,
    riskProfile,
    referenceMonth,
  };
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

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = bodySchema ? bodySchema.parse(await request.json().catch(() => undefined)) : undefined;

    const inputs = await computeAutoInputs(session.user.id, {
      month: body?.month,
      monthsBack: body?.monthsBack,
    });

    if (!inputs.monthlyNetIncome || !Number.isFinite(inputs.monthlyNetIncome) || inputs.monthlyNetIncome <= 0) {
      return NextResponse.json(
        {
          error: 'Não foi possível gerar automaticamente',
          details:
            'Não encontramos renda suficiente nas transações (últimos meses) nem nas previsões do mês de referência. Cadastre ao menos 1 entrada (tipo: income) em Transações ou em Previsões e tente novamente.',
        },
        { status: 400 }
      );
    }

    const report = generateFamilyFinancialPlanningReport({
      monthlyNetIncome: inputs.monthlyNetIncome,
      familyComposition: inputs.familyComposition,
      fixedExpenses: inputs.fixedExpenses,
      debts: inputs.debts,
      objectives: inputs.objectives,
      riskProfile: inputs.riskProfile,
    });

    const name = body?.name?.trim() || `Planejamento Familiar (Auto) - ${inputs.referenceMonth}`;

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
        inputs.monthlyNetIncome,
        inputs.familyComposition,
        inputs.fixedExpenses,
        inputs.debts,
        JSON.stringify(inputs.objectives),
        inputs.riskProfile,
        JSON.stringify(report),
        now,
        now,
      ]
    );

    if (!created.success) {
      throw new Error(created.error || 'Erro ao gerar planejamento familiar automático');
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
    console.error('Erro ao gerar planejamento familiar automaticamente (D1):', error);
    return internalServerError(error);
  }
}
