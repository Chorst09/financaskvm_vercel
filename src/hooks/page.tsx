'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BudgetSummaryCard } from '@/components/planning/budget-summary-card';
import { useBudgets } from '@/hooks/useBudgets';
import { PlannedVsActualCard } from '@/components/planning/planned-vs-actual-card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, addMonths, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useQuery } from '@tanstack/react-query';
import { FinancialGoal, CashFlowProjectionPoint } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import {
  ResponsiveContainer,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Line,
} from 'recharts';

const fetchFinancialGoals = async (): Promise<FinancialGoal[]> => {
  const res = await fetch('/api/financial-goals');
  if (!res.ok) throw new Error('Falha ao buscar metas financeiras');
  return res.json();
};

const fetchCashFlowProjection = async (): Promise<CashFlowProjectionPoint[]> => {
  const res = await fetch('/api/planning/cashflow', { method: 'POST' });
  if (!res.ok) throw new Error('Falha ao buscar projeção de fluxo de caixa');
  return res.json();
};

export default function FinancialPlanningPage() {
  const [currentDate, setCurrentDate] = React.useState(new Date());

  const {
    budgets,
    isLoading: isLoadingBudgets,
    error: budgetsError,
  } = useBudgets(currentDate.getFullYear(), currentDate.getMonth() + 1);

  const budgetSummary = React.useMemo(() => {
    if (!budgets) return { totalPlanned: 0, totalSpent: 0 };
    const totalPlanned = budgets.reduce((sum, b) => sum + b.plannedAmount, 0);
    const totalSpent = budgets.reduce((sum, b) => sum + b.actualAmount, 0);
    return { totalPlanned, totalSpent };
  }, [budgets]);

  const { data: goals, isLoading: isLoadingGoals } = useQuery<FinancialGoal[], Error>({
    queryKey: ['financialGoals'],
    queryFn: fetchFinancialGoals,
  });

  const { data: cashFlow, isLoading: isLoadingCashFlow } = useQuery<CashFlowProjectionPoint[], Error>({
    queryKey: ['cashFlowProjection'],
    queryFn: fetchCashFlowProjection,
    refetchOnWindowFocus: false, // Evita refetchs desnecessários para a projeção
  });

  const handlePreviousMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Planejamento Financeiro</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Orçamentos Mensais</CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={handlePreviousMonth}><ChevronLeft className="h-4 w-4" /></Button>
                <span className="font-medium text-center w-32 capitalize">
                  {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
                </span>
                <Button variant="outline" size="icon" onClick={handleNextMonth}><ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoadingBudgets && <p>Carregando orçamentos...</p>}
            {budgetsError && <p className="text-red-500">{budgetsError.message}</p>}
            {budgets && budgets.length > 0 ? (
              <>
                <BudgetSummaryCard
                  totalPlanned={budgetSummary.totalPlanned}
                  totalSpent={budgetSummary.totalSpent}
                />
                <div className="grid gap-4 md:grid-cols-2">
                  {budgets.map(budget => (
                    <PlannedVsActualCard key={budget.categoryId} budget={budget} />
                  ))}
                </div>
              </>
            ) : (
              !isLoadingBudgets && <p>Nenhum orçamento definido para este mês.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Metas de Poupança</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {isLoadingGoals && <p>Carregando metas...</p>}
            {goals && goals.length > 0 ? (
              goals.map(goal => (
                <div key={goal.id}>
                  <div className="flex justify-between mb-1">
                    <span className="font-medium">{goal.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                    </span>
                  </div>
                  <Progress value={(goal.currentAmount / goal.targetAmount) * 100} />
                </div>
              ))
            ) : (
              !isLoadingGoals && <p>Nenhuma meta de poupança criada.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Projeção de Fluxo de Caixa (Próximos 12 meses)</CardTitle></CardHeader>
        <CardContent>
          {isLoadingCashFlow && <p>Gerando projeção...</p>}
          {cashFlow && (
            <div className="h-[300px] w-full">
              <ResponsiveContainer>
                <LineChart data={cashFlow}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(tick) => format(new Date(tick), 'MMM/yy', { locale: ptBR })} />
                  <YAxis tickFormatter={(tick) => formatCurrency(tick)} width={80} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    labelFormatter={(label) => format(new Date(label), 'dd/MM/yyyy', { locale: ptBR })}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="projectedBalance"
                    name="Saldo Projetado"
                    stroke="#8884d8"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="targetBalance"
                    name="Saldo Meta"
                    stroke="#82ca9d"
                    strokeDasharray="5 5"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
// @ts-nocheck
