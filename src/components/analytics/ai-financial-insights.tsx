"use client";

import * as React from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Brain, RefreshCw, TriangleAlert, PiggyBank, Sparkles } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

type InsightData = {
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
  insights: {
    summary: string;
    warnings: Array<{ title: string; detail: string }>;
    opportunities: Array<{
      title: string;
      detail: string;
      estimatedMonthlySavings: number;
    }>;
    recommendations: string[];
    confidence: 'high' | 'medium' | 'low';
    generatedBy: 'openai' | 'local';
  };
  generatedAt: string;
};

interface AIFinancialInsightsProps {
  month?: Date;
  className?: string;
}

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function AIFinancialInsights({ month, className }: AIFinancialInsightsProps) {
  const selectedMonth = month ?? new Date();
  const monthKey = React.useMemo(() => format(selectedMonth, 'yyyy-MM'), [selectedMonth]);

  const [loading, setLoading] = React.useState(false);
  const [data, setData] = React.useState<InsightData | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const loadInsights = React.useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/financial-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month: monthKey, monthsBack: 3 }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload?.error || 'Não foi possível gerar insights agora.');
      }

      setData(payload as InsightData);
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : 'Erro desconhecido ao gerar insights.');
    } finally {
      setLoading(false);
    }
  }, [monthKey]);

  React.useEffect(() => {
    void loadInsights();
  }, [loadInsights]);

  return (
    <Card className={className}>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="font-headline flex items-center gap-2 text-lg sm:text-xl">
              <Brain className="h-5 w-5 text-primary" />
              Insights Financeiros com IA
            </CardTitle>
            <CardDescription>
              Análise automática de despesas, previsões e oportunidades de economia para{' '}
              {format(selectedMonth, 'MMMM yyyy', { locale: ptBR })}.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadInsights()}
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {loading && (
          <div className="rounded-md border p-4 text-sm text-muted-foreground">
            Gerando análise financeira...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/20 dark:text-red-300">
            {error}
          </div>
        )}

        {!loading && !error && data && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">
                Fonte: {data.insights.generatedBy === 'openai' ? 'OpenAI' : 'Fallback local'}
              </Badge>
              <Badge variant="outline">
                Confiança: {data.insights.confidence === 'high' ? 'Alta' : data.insights.confidence === 'medium' ? 'Média' : 'Baixa'}
              </Badge>
              <Badge variant="outline">
                Precisão previsão: {data.period.forecastAccuracy.toFixed(1)}%
              </Badge>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">Receitas</p>
                <p className="font-semibold text-green-600 dark:text-green-400">{formatCurrency(data.period.income)}</p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">Despesas</p>
                <p className="font-semibold text-red-600 dark:text-red-400">{formatCurrency(data.period.expenses)}</p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">Saldo</p>
                <p className={data.period.savings >= 0 ? 'font-semibold text-green-600 dark:text-green-400' : 'font-semibold text-red-600 dark:text-red-400'}>
                  {formatCurrency(data.period.savings)}
                </p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">Taxa de economia</p>
                <p className={data.period.savingsRate >= 0 ? 'font-semibold text-primary' : 'font-semibold text-red-600 dark:text-red-400'}>
                  {data.period.savingsRate.toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="rounded-md border p-4">
              <p className="text-sm leading-relaxed">{data.insights.summary}</p>
            </div>

            {data.insights.warnings.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <TriangleAlert className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                  Pontos de atenção
                </div>
                <div className="space-y-2">
                  {data.insights.warnings.map((warning, index) => (
                    <div
                      key={`${warning.title}-${index}`}
                      className="rounded-md border border-orange-200 bg-orange-50 p-3 dark:border-orange-800 dark:bg-orange-950/20"
                    >
                      <p className="text-sm font-medium text-orange-700 dark:text-orange-300">{warning.title}</p>
                      <p className="text-xs text-orange-700/90 dark:text-orange-300/90">{warning.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.insights.opportunities.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <PiggyBank className="h-4 w-4 text-green-600 dark:text-green-400" />
                  Oportunidades de economia
                </div>
                <div className="space-y-2">
                  {data.insights.opportunities.map((opportunity, index) => (
                    <div
                      key={`${opportunity.title}-${index}`}
                      className="rounded-md border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-950/20"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-green-700 dark:text-green-300">{opportunity.title}</p>
                        <Badge variant="secondary" className="whitespace-nowrap">
                          {formatCurrency(opportunity.estimatedMonthlySavings)}/mês
                        </Badge>
                      </div>
                      <p className="text-xs text-green-700/90 dark:text-green-300/90">{opportunity.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.insights.recommendations.length > 0 && (
              <>
                <Separator />
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Recomendações práticas
                  </div>
                  <div className="space-y-2">
                    {data.insights.recommendations.map((recommendation, index) => (
                      <div key={`${index}-${recommendation.slice(0, 16)}`} className="rounded-md border p-3 text-sm">
                        {recommendation}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

