import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { getSessionUser } from '@/lib/api-session';
import { queryD1All, queryD1One } from '@/lib/d1-client';

const bodySchema = z
  .object({
    month: z
      .string()
      .regex(/^\d{4}-\d{2}$/)
      .optional(),
    monthsBack: z.number().int().min(1).max(12).optional(),
  })
  .optional();

const aiResponseSchema = z.object({
  summary: z.string().min(1).max(1200),
  warnings: z
    .array(
      z.object({
        title: z.string().min(1).max(120),
        detail: z.string().min(1).max(500),
      })
    )
    .max(8)
    .default([]),
  opportunities: z
    .array(
      z.object({
        title: z.string().min(1).max(120),
        detail: z.string().min(1).max(500),
        estimatedMonthlySavings: z.number().min(0).max(1_000_000),
      })
    )
    .max(8)
    .default([]),
  recommendations: z.array(z.string().min(1).max(400)).max(10).default([]),
  confidence: z.enum(['high', 'medium', 'low']),
});

type FinancialInsightResponse = {
  period: {
    month: string;
    income: number;
    expenses: number;
    savings: number;
    savingsRate: number;
    forecastedIncome: number;
    forecastedExpenses: number;
    forecastAccuracy: number;
    topExpenseCategories: Array<{ category: string; amount: number; share: number }>;
    budgetDeviations: Array<{
      category: string;
      planned: number;
      actual: number;
      difference: number;
      differencePercent: number;
    }>;
  };
  insights: z.infer<typeof aiResponseSchema> & {
    generatedBy: 'openai' | 'local';
  };
  generatedAt: string;
};

function toYM(date: Date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function startOfUtcMonth(ym: string) {
  const [yearRaw, monthRaw] = ym.split('-');
  const year = Number(yearRaw);
  const month = Number(monthRaw);
  return new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
}

function addUtcMonths(base: Date, months: number) {
  return new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + months, 1, 0, 0, 0, 0));
}

function parsePossibleJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      const candidate = trimmed.slice(firstBrace, lastBrace + 1);
      return JSON.parse(candidate);
    }
    throw new Error('Resposta de IA sem JSON válido');
  }
}

function buildLocalInsights(input: {
  month: string;
  income: number;
  expenses: number;
  savings: number;
  savingsRate: number;
  forecastedExpenses: number;
  forecastAccuracy: number;
  topExpenseCategories: Array<{ category: string; amount: number; share: number }>;
  budgetDeviations: Array<{
    category: string;
    planned: number;
    actual: number;
    difference: number;
    differencePercent: number;
  }>;
}): z.infer<typeof aiResponseSchema> {
  const warnings: Array<{ title: string; detail: string }> = [];
  const opportunities: Array<{
    title: string;
    detail: string;
    estimatedMonthlySavings: number;
  }> = [];
  const recommendations: string[] = [];

  if (input.savings < 0) {
    warnings.push({
      title: 'Déficit no mês',
      detail:
        'Os gastos ficaram acima da renda no período. Priorize corte de despesas variáveis e renegociação de custos fixos.',
    });
  }

  if (input.forecastedExpenses > 0 && input.forecastAccuracy < 70) {
    warnings.push({
      title: 'Baixa aderência entre previsto e realizado',
      detail:
        'A diferença entre previsão e gasto real está alta. Revisar previsões recorrentes melhora a tomada de decisão.',
    });
  }

  const overBudget = input.budgetDeviations
    .filter((item) => item.difference > 0)
    .sort((a, b) => b.difference - a.difference)
    .slice(0, 3);

  for (const item of overBudget) {
    const estimatedMonthlySavings = Math.round(item.difference * 0.5 * 100) / 100;
    opportunities.push({
      title: `Ajustar orçamento de ${item.category}`,
      detail: `Categoria ${item.category} está acima do planejado em R$ ${item.difference.toFixed(2)}. Redução gradual de 50% do excesso é uma meta viável.`,
      estimatedMonthlySavings,
    });
  }

  const topCategory = input.topExpenseCategories[0];
  if (topCategory && topCategory.share >= 35) {
    const estimatedMonthlySavings = Math.round(topCategory.amount * 0.08 * 100) / 100;
    opportunities.push({
      title: `Revisar gastos em ${topCategory.category}`,
      detail:
        `${topCategory.category} concentra ${topCategory.share.toFixed(1)}% das despesas do mês. Um corte de 8% pode gerar economia relevante.`,
      estimatedMonthlySavings,
    });
  }

  if (input.savingsRate < 10) {
    recommendations.push(
      'Defina teto semanal para as duas categorias de maior gasto e acompanhe diariamente por 30 dias.'
    );
  } else {
    recommendations.push(
      'Mantenha o padrão atual e direcione parte da sobra para objetivos com aporte automático no início do mês.'
    );
  }

  recommendations.push(
    'Padronize previsões recorrentes (aluguel, contas fixas, assinaturas) para aumentar a precisão do planejamento.'
  );
  recommendations.push(
    'Revise contratos e assinaturas a cada 90 dias para capturar oportunidades de redução de custos.'
  );

  const summary =
    input.savings >= 0
      ? `No mês ${input.month}, você teve superávit de R$ ${input.savings.toFixed(2)} com taxa de economia de ${input.savingsRate.toFixed(1)}%.`
      : `No mês ${input.month}, houve déficit de R$ ${Math.abs(input.savings).toFixed(2)} e é necessário reduzir despesas no curto prazo.`;

  return {
    summary,
    warnings,
    opportunities: opportunities.slice(0, 4),
    recommendations: recommendations.slice(0, 5),
    confidence: warnings.length >= 2 ? 'medium' : 'high',
  };
}

async function generateWithOpenAI(input: {
  month: string;
  income: number;
  expenses: number;
  savings: number;
  savingsRate: number;
  forecastedIncome: number;
  forecastedExpenses: number;
  forecastAccuracy: number;
  topExpenseCategories: Array<{ category: string; amount: number; share: number }>;
  budgetDeviations: Array<{
    category: string;
    planned: number;
    actual: number;
    difference: number;
    differencePercent: number;
  }>;
}): Promise<z.infer<typeof aiResponseSchema> | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_FINANCIAL_MODEL || process.env.OPENAI_MODEL || 'gpt-4o-mini';

  const systemPrompt =
    'Você é um analista financeiro pessoal. Responda em português do Brasil, objetivo e prático. Retorne somente JSON válido.';

  const userPrompt = `
Gere uma análise financeira do mês com foco em economia prática.

Dados:
${JSON.stringify(input, null, 2)}

Formato JSON obrigatório:
{
  "summary": "string",
  "warnings": [{"title":"string","detail":"string"}],
  "opportunities": [{"title":"string","detail":"string","estimatedMonthlySavings": 0}],
  "recommendations": ["string"],
  "confidence": "high|medium|low"
}

Regras:
- Use no máximo 4 opportunities.
- "estimatedMonthlySavings" deve ser número >= 0.
- Recomendações precisam ser acionáveis e específicas.
`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 900,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI error ${response.status}: ${errorText}`);
  }

  const json = await response.json();
  const content = json?.choices?.[0]?.message?.content;
  if (!content || typeof content !== 'string') {
    throw new Error('Resposta vazia da OpenAI');
  }

  const parsed = parsePossibleJsonObject(content);
  return aiResponseSchema.parse(parsed);
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = bodySchema.parse(await request.json().catch(() => undefined));
    const now = new Date();
    const targetMonth = body?.month || toYM(now);
    const monthsBack = body?.monthsBack ?? 3;

    const monthStart = startOfUtcMonth(targetMonth);
    const monthEndExclusive = addUtcMonths(monthStart, 1);
    const historyStart = addUtcMonths(monthStart, -(monthsBack - 1));

    const [historyTransactions, monthForecasts, activePlan] = await Promise.all([
      queryD1All(
        `SELECT
           t.amount,
           t.type,
           t.date,
           t.status,
           t.categoryId,
           c.name as categoryName
         FROM transactions t
         LEFT JOIN categories c ON c.id = t.categoryId
         WHERE t.userId = ?
           AND t.status IN ('completed', 'paid')
           AND datetime(t.date) >= datetime(?)
           AND datetime(t.date) < datetime(?)`,
        [user.id, historyStart.toISOString(), monthEndExclusive.toISOString()]
      ),
      queryD1All(
        `SELECT amount, type, category
         FROM forecast_items
         WHERE userId = ?
           AND datetime(date) >= datetime(?)
           AND datetime(date) < datetime(?)`,
        [user.id, monthStart.toISOString(), monthEndExclusive.toISOString()]
      ),
      queryD1One(
        `SELECT id
         FROM financial_plans
         WHERE userId = ? AND status = 'active'
         ORDER BY datetime(updatedAt) DESC
         LIMIT 1`,
        [user.id]
      ),
    ]);

    const monthTransactions = historyTransactions.filter((t) => {
      const d = new Date(t.date);
      return d >= monthStart && d < monthEndExclusive;
    });

    const income = monthTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + Math.abs(Number(t.amount || 0)), 0);

    const expenses = monthTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(Number(t.amount || 0)), 0);

    const savings = income - expenses;
    const savingsRate = income > 0 ? (savings / income) * 100 : 0;

    const forecastedIncome = monthForecasts
      .filter((f) => f.type === 'income')
      .reduce((sum, f) => sum + Math.abs(Number(f.amount || 0)), 0);

    const forecastedExpenses = monthForecasts
      .filter((f) => f.type === 'expense')
      .reduce((sum, f) => sum + Math.abs(Number(f.amount || 0)), 0);

    const expenseAccuracy =
      forecastedExpenses > 0 && expenses > 0
        ? (Math.min(forecastedExpenses, expenses) / Math.max(forecastedExpenses, expenses)) * 100
        : 0;
    const incomeAccuracy =
      forecastedIncome > 0 && income > 0
        ? (Math.min(forecastedIncome, income) / Math.max(forecastedIncome, income)) * 100
        : 0;
    const forecastAccuracy =
      forecastedIncome > 0 || forecastedExpenses > 0
        ? (incomeAccuracy + expenseAccuracy) / 2
        : 0;

    const categoryTotals = new Map<string, number>();
    for (const t of monthTransactions) {
      if (t.type !== 'expense') continue;
      const category = String(t.categoryName || 'Sem categoria');
      categoryTotals.set(category, (categoryTotals.get(category) || 0) + Math.abs(Number(t.amount || 0)));
    }

    const topExpenseCategories = Array.from(categoryTotals.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        share: expenses > 0 ? (amount / expenses) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    let budgetDeviations: FinancialInsightResponse['period']['budgetDeviations'] = [];

    if (activePlan?.id) {
      const [budgets, actualByCategory] = await Promise.all([
        queryD1All(
          `SELECT b.categoryId, b.plannedAmount, c.name as categoryName
           FROM financial_plan_budgets b
           JOIN categories c ON c.id = b.categoryId
           WHERE b.planId = ? AND b.month = ?`,
          [activePlan.id, targetMonth]
        ),
        queryD1All(
          `SELECT categoryId, ABS(SUM(amount)) as actual
           FROM transactions
           WHERE userId = ?
             AND type = 'expense'
             AND status IN ('completed', 'paid')
             AND categoryId IS NOT NULL
             AND datetime(date) >= datetime(?)
             AND datetime(date) < datetime(?)
           GROUP BY categoryId`,
          [user.id, monthStart.toISOString(), monthEndExclusive.toISOString()]
        ),
      ]);

      const actualMap = new Map<string, number>();
      for (const row of actualByCategory) {
        actualMap.set(String(row.categoryId), Number(row.actual || 0));
      }

      budgetDeviations = budgets
        .map((b) => {
          const planned = Number(b.plannedAmount || 0);
          const actual = Number(actualMap.get(String(b.categoryId)) || 0);
          const difference = actual - planned;
          const differencePercent = planned > 0 ? (difference / planned) * 100 : 0;
          return {
            category: String(b.categoryName || 'Sem categoria'),
            planned,
            actual,
            difference,
            differencePercent,
          };
        })
        .sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference))
        .slice(0, 8);
    }

    const insightInput = {
      month: targetMonth,
      income,
      expenses,
      savings,
      savingsRate,
      forecastedIncome,
      forecastedExpenses,
      forecastAccuracy,
      topExpenseCategories,
      budgetDeviations,
    };

    let insights: z.infer<typeof aiResponseSchema> | null = null;
    let generatedBy: 'openai' | 'local' = 'local';

    try {
      insights = await generateWithOpenAI(insightInput);
      if (insights) {
        generatedBy = 'openai';
      }
    } catch (error) {
      console.error('[AI Financial Insights] falha no OpenAI, usando fallback local:', error);
    }

    if (!insights) {
      insights = buildLocalInsights(insightInput);
    }

    const response: FinancialInsightResponse = {
      period: {
        month: targetMonth,
        income,
        expenses,
        savings,
        savingsRate,
        forecastedIncome,
        forecastedExpenses,
        forecastAccuracy,
        topExpenseCategories,
        budgetDeviations,
      },
      insights: {
        ...insights,
        generatedBy,
      },
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('[AI Financial Insights] erro interno:', error);
    return NextResponse.json({ error: 'Erro ao gerar análise financeira' }, { status: 500 });
  }
}

