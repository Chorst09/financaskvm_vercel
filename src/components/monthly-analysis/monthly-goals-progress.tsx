"use client";

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Target, TrendingUp, Calendar, CheckCircle2 } from 'lucide-react';
import { format, isWithinInterval, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface MonthlyGoalsProgressProps {
  goalContributions: Array<{
    id: string;
    goalId: string;
    amount: number;
    date: string;
  }>;
  financialGoals: Array<{
    id: string;
    name: string;
    targetAmount: number;
    startDate: string;
    endDate: string;
  }>;
  period: {
    start: Date;
    end: Date;
  };
}

export function MonthlyGoalsProgress({ 
  goalContributions, 
  financialGoals, 
  period 
}: MonthlyGoalsProgressProps) {
  const safeParseDateISO = React.useCallback((dateString: string) => {
    try {
      if (!dateString) return null;
      const parsed = parseISO(dateString);
      return isNaN(parsed.getTime()) ? null : parsed;
    } catch {
      return null;
    }
  }, []);

  const goalsData = React.useMemo(() => {
    return financialGoals.map(goal => {
      const monthlyContributions = goalContributions.filter(contribution => {
        const date = safeParseDateISO(contribution.date);
        return contribution.goalId === goal.id && 
               date && 
               isWithinInterval(date, period);
      });
      
      const monthlyTotal = monthlyContributions.reduce((acc, c) => acc + c.amount, 0);
      
      // Calculate current amount from all contributions
      const allContributions = goalContributions.filter(c => c.goalId === goal.id);
      const currentAmount = allContributions.reduce((acc, c) => acc + c.amount, 0);
      
      const progressPercentage = goal.targetAmount > 0 ? (currentAmount / goal.targetAmount) * 100 : 0;
      const isCompleted = currentAmount >= goal.targetAmount;
      
      // Calculate monthly target (simple estimation)
      const targetDate = goal.endDate ? safeParseDateISO(goal.endDate) : null;
      const today = new Date();
      const monthsRemaining = targetDate ? 
        Math.max(1, Math.ceil((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24 * 30))) : 
        12; // Default to 12 months if no end date
      const remainingAmount = Math.max(0, goal.targetAmount - currentAmount);
      const suggestedMonthlyContribution = remainingAmount / monthsRemaining;
      
      return {
        ...goal,
        currentAmount,
        monthlyContributions: monthlyTotal,
        progressPercentage: Math.min(100, progressPercentage),
        isCompleted,
        suggestedMonthlyContribution,
        monthsRemaining
      };
    }).sort((a, b) => b.monthlyContributions - a.monthlyContributions);
  }, [goalContributions, financialGoals, period, safeParseDateISO]);

  const formatCurrency = (value: number) => {
    return Math.abs(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const totalMonthlyContributions = goalsData.reduce((acc, goal) => acc + goal.monthlyContributions, 0);

  if (goalsData.length === 0) {
    return (
      <Card className="bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-slate-900 border-blue-200 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2 text-slate-900 dark:text-white">
            <Target className="h-5 w-5" />
            Progresso das Metas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32 text-slate-600 dark:text-slate-400">
            <div className="text-center">
              <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Nenhuma meta financeira cadastrada</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-slate-900 text-slate-900 dark:text-white border-blue-200 dark:border-slate-700">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2 text-slate-900 dark:text-white">
          <Target className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          Progresso das Metas
        </CardTitle>
        {totalMonthlyContributions > 0 && (
          <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <TrendingUp className="h-4 w-4" />
            Total investido este mês: {formatCurrency(totalMonthlyContributions)}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {goalsData.map((goal) => (
            <div key={goal.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-slate-900 dark:text-white">{goal.name}</h4>
                  {goal.isCompleted && (
                    <Badge variant="default" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border-green-200 dark:border-green-700">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Concluída
                    </Badge>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-300">
                    {goal.progressPercentage.toFixed(1)}% concluído
                  </div>
                </div>
              </div>
              
              <Progress value={goal.progressPercentage} className="h-2" />
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white">Este mês</div>
                    <div className="text-slate-700 dark:text-slate-300">
                      {formatCurrency(goal.monthlyContributions)}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white">Sugerido/mês</div>
                    <div className="text-slate-700 dark:text-slate-300">
                      {formatCurrency(goal.suggestedMonthlyContribution)}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white">Prazo</div>
                    <div className="text-slate-700 dark:text-slate-300">
                      {goal.endDate ? (() => {
                        const date = safeParseDateISO(goal.endDate);
                        return date ? format(date, 'MMM/yyyy', { locale: ptBR }) : 'Data inválida';
                      })() : 'Não definido'}
                    </div>
                  </div>
                </div>
              </div>
              
              {goal.monthlyContributions > 0 && goal.suggestedMonthlyContribution > 0 && (
                <div className="mt-2">
                  {goal.monthlyContributions >= goal.suggestedMonthlyContribution ? (
                    <Badge variant="default" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border-green-200 dark:border-green-700">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Meta mensal atingida!
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200 dark:border-orange-700">
                      Faltam {formatCurrency(goal.suggestedMonthlyContribution - goal.monthlyContributions)} para a meta mensal
                    </Badge>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
