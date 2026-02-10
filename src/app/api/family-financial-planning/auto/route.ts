import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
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
  // Heuristica simples (pt-BR) para gastos essenciais/fixos.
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

  // Month de referencia para previsoes.
  const currentMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
  let referenceMonth = options.month || toYM(now);
  const currentYM = toYM(now);
  const currentStart = startOfUTCMonthFromYM(currentYM);
  const nextStart = addUTCMonths(currentStart, 1);
  const nextYM = toYM(nextStart);

  if (!options.month) {
    const [countCurrent, countNext] = await Promise.all([
      prisma.forecastItem.count({ where: { userId, date: { gte: currentStart, lt: nextStart } } }),
      prisma.forecastItem.count({ where: { userId, date: { gte: nextStart, lt: addUTCMonths(nextStart, 1) } } }),
    ]);
    if (countNext > countCurrent) referenceMonth = nextYM;
    else referenceMonth = currentYM;
  }

  const forecastMonthStart = startOfUTCMonthFromYM(referenceMonth);

  // Periodo de transacoes: ultimos N meses completos ate o inicio do mes de referencia (sem incluir mes em andamento).
  // Se o mes de referencia for no futuro, usamos meses completos ate o mes atual.
  const txEndExclusive = forecastMonthStart < currentMonthStart ? forecastMonthStart : currentMonthStart;
  const txStartInclusive = addUTCMonths(txEndExclusive, -monthsBack);

  const months: string[] = [];
  for (let i = 0; i < monthsBack; i++) {
    months.push(toYM(addUTCMonths(txStartInclusive, i)));
  }

  const tx = await prisma.transaction.findMany({
    where: {
      userId,
      status: { in: ['completed', 'paid'] },
      date: { gte: txStartInclusive, lt: txEndExclusive },
    },
    select: {
      amount: true,
      type: true,
      date: true,
      description: true,
      category: { select: { name: true } },
    },
  });

  const incomeByMonth = new Map<string, number>(months.map((m) => [m, 0]));
  const essentialExpenseByMonth = new Map<string, number>(months.map((m) => [m, 0]));
  const expenseByMonth = new Map<string, number>(months.map((m) => [m, 0]));

  for (const t of tx) {
    const key = toYM(t.date);
    if (!incomeByMonth.has(key)) continue;

    const amount = Math.abs(t.amount);
    if (t.type === 'income') {
      incomeByMonth.set(key, (incomeByMonth.get(key) || 0) + amount);
      continue;
    }

    if (t.type === 'expense') {
      expenseByMonth.set(key, (expenseByMonth.get(key) || 0) + amount);
    }

    const cat = t.category?.name || '';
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
    prisma.forecastItem.findMany({
      where: { userId, date: { gte: forecastMonthStart, lt: forecastMonthEndExclusive } },
      select: { amount: true, type: true, isFixed: true, category: true, description: true, date: true },
    }),
    prisma.forecastItem.findMany({
      where: { userId, date: { gte: recurrenceWindowStart, lt: forecastMonthEndExclusive } },
      select: { type: true, category: true, description: true, date: true },
    }),
  ]);

  // Detectar itens recorrentes (aparecem em >=2 meses no histórico recente).
  const keyMonths = new Map<string, Set<string>>();
  for (const f of recurrenceForecasts) {
    if (f.type !== 'expense') continue;
    const key = `${normalizeText(f.category || '')}|${normalizeText(f.description || '')}`;
    const ym = toYM(f.date);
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
    const amount = Math.abs(f.amount);
    if (f.type === 'income') forecastIncome += amount;
    if (
      f.type === 'expense' &&
      (f.isFixed ||
        isEssentialExpense(f.category) ||
        isEssentialExpense(f.description) ||
        recurringKeys.has(`${normalizeText(f.category || '')}|${normalizeText(f.description || '')}`))
    ) {
      forecastFixedExpense += amount;
    }
  }

  const monthlyNetIncome = forecastIncome > 0 ? forecastIncome : avgIncome;
  const fixedExpenses = forecastFixedExpense > 0 ? forecastFixedExpense : avgEssential > 0 ? avgEssential : avgExpense;

  // Debitos (heuristica): cartoes com saldo e contas negativas.
  const [cards, accounts] = await Promise.all([
    prisma.creditCard.findMany({
      where: { userId, currentBalance: { gt: 0 } },
      select: { name: true, currentBalance: true },
      orderBy: { currentBalance: 'desc' },
    }),
    prisma.bankAccount.findMany({
      where: { userId, balance: { lt: 0 } },
      select: { name: true, balance: true },
      orderBy: { balance: 'asc' },
    }),
  ]);

  const debtLines: string[] = [];
  for (const c of cards) {
    if (!c.currentBalance || c.currentBalance <= 0) continue;
    debtLines.push(`Cartão ${c.name}: saldo aproximado R$ ${c.currentBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  }
  for (const a of accounts) {
    if (a.balance >= 0) continue;
    debtLines.push(`Conta ${a.name}: saldo negativo R$ ${Math.abs(a.balance).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  }
  const debts = debtLines.length > 0 ? debtLines.join('\n') : 'NENHUMA';

  // Objetivos: metas e planos ja cadastrados.
  const planningClient = (prisma as any).familyFinancialPlanning;
  const [goals, plans, lastPlanning] = await Promise.all([
    prisma.financialGoal.findMany({
      where: { userId, status: 'active' },
      select: { name: true },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.financialPlan.findMany({
      where: { userId, status: { in: ['draft', 'active'] } },
      select: { name: true },
      orderBy: { updatedAt: 'desc' },
    }),
    planningClient?.findFirst
      ? planningClient.findFirst({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: { riskProfile: true, familyComposition: true },
        })
      : null,
  ]);

  const objSet = new Set<string>();
  for (const g of goals) objSet.add(g.name.trim());
  for (const p of plans) objSet.add(p.name.trim());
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

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const planningClient = (prisma as any).familyFinancialPlanning;
    if (!planningClient) {
      return internalServerError(
        'Prisma Client desatualizado. Rode `prisma generate` e reinicie o servidor.'
      );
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

    const name =
      body?.name?.trim() ||
      `Planejamento Familiar (Auto) - ${inputs.referenceMonth}`;

    const created = await planningClient.create({
      data: {
        userId: session.user.id,
        name,
        monthlyNetIncome: inputs.monthlyNetIncome,
        familyComposition: inputs.familyComposition,
        fixedExpenses: inputs.fixedExpenses,
        debts: inputs.debts,
        objectives: inputs.objectives,
        riskProfile: inputs.riskProfile,
        report: report as any,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao gerar planejamento familiar automaticamente:', error);
    return internalServerError(error);
  }
}
