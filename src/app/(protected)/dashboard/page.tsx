'use client';

import * as React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Scale, Wallet } from 'lucide-react';
import { format, startOfMonth, endOfMonth, subMonths, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useTransactions } from '@/hooks/useTransactions';

// Importar componentes de dashboard
import { AiTips } from '@/components/dashboard/ai-tips';
import { SpendingVisualization } from '@/components/dashboard/spending-visualization';
import { CreditCardLimitsOverview } from '@/components/dashboard/credit-card-limits-overview';
import { UpcomingCreditCardBills } from '@/components/dashboard/upcoming-credit-card-bills';
import { CreditCardForecastChart } from '@/components/dashboard/credit-card-forecast-chart';
import { CreditCardSpendingComparison } from '@/components/dashboard/credit-card-spending-comparison';
import { CurrentBalanceChart } from '@/components/dashboard/current-balance-chart';
import { DueDateAlerts } from '@/components/alerts/due-date-alerts';
import { AnalyticsSummary } from '@/components/analytics/analytics-summary';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  // Buscar transações do mês atual
  const startDate = startOfMonth(currentMonth).toISOString();
  const endDate = endOfMonth(currentMonth).toISOString();
  const { transactions, loading } = useTransactions(startDate, endDate);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  if (status === 'loading' || loading) {
    return <div className="flex items-center justify-center min-h-screen">Carregando...</div>;
  }

  if (!session) {
    return null;
  }

  const changeMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1));
  };

  // Calcular totais do mês
  const monthlyIncome = transactions
    .filter(t => t.type === 'income' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpenses = transactions
    .filter(t => t.type === 'expense' && t.status === 'completed')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const monthlyBalance = monthlyIncome - monthlyExpenses;

  // Pegar as 5 transações mais recentes
  const recentTransactions = transactions
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="w-full p-3 sm:p-4 md:p-6 lg:p-8 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-green-600">Dashboard</h1>
          <p className="text-muted-foreground text-sm sm:text-base">Visão geral das suas finanças</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 border rounded-lg p-1 bg-muted">
            <Button variant="ghost" size="icon" onClick={() => changeMonth('prev')}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <span className="w-40 text-center font-semibold capitalize">
              {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
            </span>
            <Button variant="ghost" size="icon" onClick={() => changeMonth('next')}>
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
          
          <Button>
            Adicionar Transação
          </Button>
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-full bg-green-500">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
              <CardTitle className="text-sm font-medium text-green-800 dark:text-green-200">
                Receita do Mês
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700 dark:text-green-300">
              R$ {monthlyIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-green-600 dark:text-green-400 mt-1">
              Total em {format(currentMonth, 'MMMM', { locale: ptBR })}
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-full bg-red-500">
                <TrendingDown className="h-4 w-4 text-white" />
              </div>
              <CardTitle className="text-sm font-medium text-red-800 dark:text-red-200">
                Despesa do Mês
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700 dark:text-red-300">
              R$ {monthlyExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">
              Total em {format(currentMonth, 'MMMM', { locale: ptBR })}
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-full bg-blue-500">
                <Scale className="h-4 w-4 text-white" />
              </div>
              <CardTitle className="text-sm font-medium text-blue-800 dark:text-blue-200">
                Balanço do Mês
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${monthlyBalance >= 0 ? 'text-blue-700 dark:text-blue-300' : 'text-red-700 dark:text-red-300'}`}>
              R$ {monthlyBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">Receitas - Despesas no período</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-full bg-purple-500">
                <Wallet className="h-4 w-4 text-white" />
              </div>
              <CardTitle className="text-sm font-medium text-purple-800 dark:text-purple-200">
                Saldo Acumulado
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">
              R$ {monthlyBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">Saldo anterior + balanço atual</p>
          </CardContent>
        </Card>
      </div>

      {/* Alertas de Vencimento */}
      <React.Suspense fallback={
        <Card>
          <CardHeader>
            <CardTitle>Alertas de Vencimento</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Carregando...</p>
          </CardContent>
        </Card>
      }>
        <DueDateAlerts />
      </React.Suspense>

      {/* Resumo Analytics */}
      <AnalyticsSummary month={currentMonth} />

      {/* Transações Recentes */}
      <Card className="border-l-4 border-l-slate-500 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900/20 dark:to-slate-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 rounded-full bg-slate-500">
              <Wallet className="h-5 w-5 text-white" />
            </div>
            <CardTitle className="font-headline text-xl text-slate-800 dark:text-slate-200">
              Transações Recentes
            </CardTitle>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Suas últimas 5 movimentações no mês selecionado
          </p>
        </CardHeader>
        <CardContent>
          {recentTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="p-4 bg-slate-200 dark:bg-slate-700 rounded-full mb-4">
                <Wallet className="h-8 w-8 text-slate-600 dark:text-slate-400" />
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-center">
                Nenhuma transação encontrada para o mês selecionado
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${
                      transaction.type === 'income' 
                        ? 'bg-green-100 dark:bg-green-900' 
                        : 'bg-red-100 dark:bg-red-900'
                    }`}>
                      {transaction.type === 'income' ? (
                        <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {transaction.description}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                        <span>{format(new Date(transaction.date), 'dd/MM/yyyy')}</span>
                        {transaction.category && (
                          <>
                            <span>•</span>
                            <span>{transaction.category.name}</span>
                          </>
                        )}
                        {transaction.status === 'pending' && (
                          <>
                            <span>•</span>
                            <span className="text-orange-500">Pendente</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className={`text-right font-semibold ${
                    transaction.type === 'income' 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {transaction.type === 'income' ? '+' : '-'}R$ {Math.abs(transaction.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cartões de Crédito */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CreditCardLimitsOverview currentMonth={currentMonth} />
        <UpcomingCreditCardBills currentMonth={currentMonth} />
      </div>

      {/* Gráficos de Veículos */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 rounded-full bg-green-500">
                <TrendingDown className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="font-headline text-xl text-green-800 dark:text-green-200">
                Despesas por Tipo
              </CardTitle>
            </div>
            <p className="text-sm text-green-600 dark:text-green-400">
              Distribuição dos gastos com veículo • R$ 348.42 total
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-12">
              <div className="p-4 bg-green-200 dark:bg-green-700 rounded-full mb-4">
                <TrendingDown className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-green-600 dark:text-green-400 text-center">
                Nenhuma despesa de manutenção com categoria registrada.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-cyan-500 bg-gradient-to-br from-cyan-50 to-cyan-100 dark:from-cyan-900/20 dark:to-cyan-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 rounded-full bg-cyan-500">
                <Scale className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="font-headline text-xl text-cyan-800 dark:text-cyan-200">
                Manutenção por Categoria
              </CardTitle>
            </div>
            <p className="text-sm text-cyan-600 dark:text-cyan-400">
              Detalhamento dos custos de manutenção
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-12">
              <div className="p-4 bg-cyan-200 dark:bg-cyan-700 rounded-full mb-4">
                <Scale className="h-8 w-8 text-cyan-600 dark:text-cyan-400" />
              </div>
              <p className="text-cyan-600 dark:text-cyan-400 text-center">
                Nenhuma despesa de manutenção com categoria registrada.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Previsões e Comparações */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CreditCardForecastChart currentMonth={currentMonth} />
        <CreditCardSpendingComparison currentMonth={currentMonth} />
      </div>

      {/* Dicas e Alertas IA */}
      <AiTips />
    </div>
  );
}
