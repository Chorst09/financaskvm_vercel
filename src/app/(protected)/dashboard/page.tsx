'use client';

import * as React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Scale, Wallet, Plus, Sparkles } from 'lucide-react';
import { format, startOfMonth, endOfMonth, subMonths, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useTransactions } from '@/hooks/useTransactions';
import { isCompletedLikeStatus } from '@/lib/transaction-helpers';

// Importar componentes modernos
import { PageTransition, StaggerContainer, StaggerItem } from '@/components/ui/page-transition';
import { ModernCard, ModernCardHeader, ModernCardTitle, ModernCardContent } from '@/components/ui/modern-card';
import { ModernButton } from '@/components/ui/modern-button';
import { PageSkeleton } from '@/components/ui/loading-states';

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
import { useVehicleExpensesDB } from '@/hooks/useVehicleExpensesDB';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  // Buscar todas as transações para calcular acumulado entre meses
  const { transactions, loading } = useTransactions();
  const { vehicleExpenses, loading: vehicleExpensesLoading } = useVehicleExpensesDB();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  if (status === 'loading' || loading || vehicleExpensesLoading) {
    return <PageSkeleton />;
  }

  if (!session) {
    return null;
  }

  const changeMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1));
  };

  const monthStart = startOfMonth(currentMonth);
  const nextMonthStart = startOfMonth(addMonths(currentMonth, 1));
  const monthEnd = endOfMonth(currentMonth);
  const yearStart = startOfMonth(new Date(currentMonth.getFullYear(), 0, 1));

  const completedTransactions = transactions.filter((t) =>
    isCompletedLikeStatus(t.status)
  );

  const getSignedAmount = (transaction: { type: string; amount: number }) => {
    if (transaction.type === 'income') return Math.abs(transaction.amount);
    if (transaction.type === 'expense') return -Math.abs(transaction.amount);
    return transaction.amount;
  };

  const monthCompletedTransactions = completedTransactions.filter((t) => {
    const date = new Date(t.date);
    return date >= monthStart && date < nextMonthStart;
  });

  // Calcular totais do mês
  const monthlyIncome = monthCompletedTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const monthlyExpenses = monthCompletedTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const monthlyBalance = monthlyIncome - monthlyExpenses;

  const openingBalance = completedTransactions
    .filter((t) => {
      const date = new Date(t.date);
      return date >= yearStart && date < monthStart;
    })
    .reduce((sum, t) => sum + getSignedAmount(t), 0);

  const accumulatedBalance = completedTransactions
    .filter((t) => {
      const date = new Date(t.date);
      return date >= yearStart && date <= monthEnd;
    })
    .reduce((sum, t) => sum + getSignedAmount(t), 0);

  // Pegar as 5 transações mais recentes
  const recentTransactions = transactions
    .filter((t) => {
      const date = new Date(t.date);
      return date >= monthStart && date < nextMonthStart;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const monthlyVehicleExpenses = vehicleExpenses.filter((expense) => {
    const date = new Date(expense.date);
    return date >= monthStart && date < nextMonthStart;
  });
  const vehicleExpenseTotal = monthlyVehicleExpenses.reduce(
    (sum, expense) => sum + Math.abs(expense.amount),
    0
  );
  const vehicleExpenseByType = monthlyVehicleExpenses.reduce<Record<string, number>>(
    (totals, expense) => {
      const label = expense.expenseType === 'fuel'
        ? 'Abastecimento'
        : expense.expenseType === 'maintenance'
          ? 'Manutenção'
          : expense.expenseType === 'documents'
            ? 'Documentos'
            : expense.expenseType === 'insurance'
              ? 'Seguro'
              : 'Outros';
      totals[label] = (totals[label] || 0) + Math.abs(expense.amount);
      return totals;
    },
    {}
  );
  const vehicleExpenseRows = Object.entries(vehicleExpenseByType)
    .sort(([, a], [, b]) => b - a);
  const maintenanceRows = monthlyVehicleExpenses
    .filter(expense => expense.expenseType === 'maintenance')
    .reduce<Record<string, number>>((totals, expense) => {
      const label = expense.maintenanceType || 'Manutenção geral';
      totals[label] = (totals[label] || 0) + Math.abs(expense.amount);
      return totals;
    }, {});

  return (
    <PageTransition>
      <div className="w-full p-3 sm:p-4 md:p-6 lg:p-8 space-y-6">
        {/* Header com Gradiente Animado */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-600 via-blue-600 to-indigo-700 p-8 text-white shadow-2xl animate-gradient-xy">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Sparkles className="h-8 w-8 animate-pulse" />
                <h1 className="text-3xl sm:text-4xl font-bold">Dashboard</h1>
              </div>
              <p className="text-white/90 text-sm sm:text-base">Visão geral das suas finanças em tempo real</p>
            </div>
            
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md rounded-xl p-1 border border-white/30">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => changeMonth('prev')}
                  className="hover:bg-white/20 text-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <span className="w-40 text-center font-semibold capitalize px-2">
                  {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
                </span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => changeMonth('next')}
                  className="hover:bg-white/20 text-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
              
              <ModernButton
                variant="default"
                size="lg"
                className="bg-white text-blue-700 hover:bg-white/90 shadow-xl"
                onClick={() => router.push('/transactions')}
              >
                <Plus className="mr-2 h-5 w-5" />
                Nova Transação
              </ModernButton>
            </div>
          </div>
        </div>

        {/* Cards de Resumo com Animação Stagger */}
        <StaggerContainer>
          <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StaggerItem>
              <ModernCard variant="gradient" hover="lift" className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-xl">
                <ModernCardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm animate-float">
                      <TrendingUp className="h-6 w-6" />
                    </div>
                    <ModernCardTitle className="text-sm font-medium text-white/90">
                      Receita do Mês
                    </ModernCardTitle>
                  </div>
                </ModernCardHeader>
                <ModernCardContent>
                  <div className="text-3xl font-bold">
                    R$ {monthlyIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-white/80 mt-2">
                    Total em {format(currentMonth, 'MMMM', { locale: ptBR })}
                  </p>
                </ModernCardContent>
              </ModernCard>
            </StaggerItem>

            <StaggerItem>
              <ModernCard variant="gradient" hover="lift" className="border-l-4 border-l-red-500 bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-xl">
                <ModernCardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm animate-float" style={{ animationDelay: '0.5s' }}>
                      <TrendingDown className="h-6 w-6" />
                    </div>
                    <ModernCardTitle className="text-sm font-medium text-white/90">
                      Despesa do Mês
                    </ModernCardTitle>
                  </div>
                </ModernCardHeader>
                <ModernCardContent>
                  <div className="text-3xl font-bold">
                    R$ {monthlyExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-white/80 mt-2">
                    Total em {format(currentMonth, 'MMMM', { locale: ptBR })}
                  </p>
                </ModernCardContent>
              </ModernCard>
            </StaggerItem>

            <StaggerItem>
              <ModernCard variant="gradient" hover="lift" className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-xl">
                <ModernCardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm animate-float" style={{ animationDelay: '1s' }}>
                      <Scale className="h-6 w-6" />
                    </div>
                    <ModernCardTitle className="text-sm font-medium text-white/90">
                      Balanço do Mês
                    </ModernCardTitle>
                  </div>
                </ModernCardHeader>
                <ModernCardContent>
                  <div className="text-3xl font-bold">
                    R$ {monthlyBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-white/80 mt-2">Receitas - Despesas no período</p>
                </ModernCardContent>
              </ModernCard>
            </StaggerItem>

            <StaggerItem>
              <ModernCard variant="gradient" hover="lift" className="border-l-4 border-l-indigo-500 bg-gradient-to-br from-indigo-500 to-sky-600 text-white shadow-xl">
                <ModernCardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm animate-float" style={{ animationDelay: '1.5s' }}>
                      <Wallet className="h-6 w-6" />
                    </div>
                    <ModernCardTitle className="text-sm font-medium text-white/90">
                      Saldo Acumulado
                    </ModernCardTitle>
                  </div>
                </ModernCardHeader>
                <ModernCardContent>
                  <div className="text-3xl font-bold">
                    R$ {accumulatedBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-white/80 mt-2">
                    Saldo anterior ({openingBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}) + balanço atual
                  </p>
                </ModernCardContent>
              </ModernCard>
            </StaggerItem>
          </div>
        </StaggerContainer>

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
        <AnalyticsSummary month={currentMonth} transactions={transactions} transactionsLoading={loading} />

        {/* Transações Recentes */}
        <ModernCard variant="glass" hover="lift" className="border-l-4 border-l-indigo-500 shadow-xl">
          <ModernCardHeader className="pb-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-600 text-white">
                <Wallet className="h-6 w-6" />
              </div>
              <ModernCardTitle className="text-2xl">
                Transações Recentes
              </ModernCardTitle>
            </div>
            <p className="text-sm text-muted-foreground">
              Suas últimas 5 movimentações no mês selecionado
            </p>
          </ModernCardHeader>
          <ModernCardContent>
            {recentTransactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="p-4 bg-muted rounded-full mb-4 animate-pulse">
                  <Wallet className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-center">
                  Nenhuma transação encontrada para o mês selecionado
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentTransactions.map((transaction, index) => (
                  <div 
                    key={transaction.id} 
                    className="flex items-center justify-between p-4 bg-card rounded-xl border border-border hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-slide-in-bottom"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${
                        transaction.type === 'income' 
                          ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                          : 'bg-gradient-to-br from-red-500 to-rose-600'
                      } text-white`}>
                        {transaction.type === 'income' ? (
                          <TrendingUp className="h-5 w-5" />
                        ) : (
                          <TrendingDown className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">
                          {transaction.description}
                        </p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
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
                              <span className="text-orange-500 font-medium">Pendente</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className={`text-right font-bold text-lg ${
                      transaction.type === 'income' 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {transaction.type === 'income' ? '+' : '-'}R$ {Math.abs(transaction.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ModernCardContent>
        </ModernCard>

        {/* Limites dos Cartões */}
        <CreditCardLimitsOverview currentMonth={currentMonth} />

        {/* Próximas Faturas */}
        <UpcomingCreditCardBills currentMonth={currentMonth} />

        {/* Gráficos de Veículos */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ModernCard variant="gradient" hover="lift" className="border-l-4 border-l-green-500 shadow-xl">
            <ModernCardHeader className="pb-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                  <TrendingDown className="h-6 w-6" />
                </div>
                <ModernCardTitle className="text-xl">
                  Despesas por Tipo
                </ModernCardTitle>
              </div>
              <p className="text-sm text-muted-foreground">
                Distribuição dos gastos com veículo • R$ {vehicleExpenseTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </ModernCardHeader>
            <ModernCardContent>
              {vehicleExpenseRows.length === 0 ? (
                <p className="text-muted-foreground text-center py-12">
                  Nenhuma despesa de veículo no mês selecionado.
                </p>
              ) : (
                <div className="space-y-3">
                  {vehicleExpenseRows.map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between rounded-lg border p-3">
                      <span className="font-medium">{label}</span>
                      <span className="font-mono">R$ {value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                    </div>
                  ))}
                </div>
              )}
            </ModernCardContent>
          </ModernCard>

          <ModernCard variant="gradient" hover="lift" className="border-l-4 border-l-cyan-500 shadow-xl">
            <ModernCardHeader className="pb-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white">
                  <Scale className="h-6 w-6" />
                </div>
                <ModernCardTitle className="text-xl">
                  Manutenção por Categoria
                </ModernCardTitle>
              </div>
              <p className="text-sm text-muted-foreground">
                Detalhamento dos custos de manutenção
              </p>
            </ModernCardHeader>
            <ModernCardContent>
              {Object.keys(maintenanceRows).length === 0 ? (
                <p className="text-muted-foreground text-center py-12">
                  Nenhuma manutenção registrada no mês selecionado.
                </p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(maintenanceRows)
                    .sort(([, a], [, b]) => b - a)
                    .map(([label, value]) => (
                      <div key={label} className="flex items-center justify-between rounded-lg border p-3">
                        <span className="font-medium">{label}</span>
                        <span className="font-mono">R$ {value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                      </div>
                    ))}
                </div>
              )}
            </ModernCardContent>
          </ModernCard>
        </div>

        {/* Previsões e Comparações */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CreditCardForecastChart currentMonth={currentMonth} />
          <CreditCardSpendingComparison currentMonth={currentMonth} />
        </div>

        {/* Dicas e Alertas IA */}
        <AiTips />
      </div>
    </PageTransition>
  );
}
