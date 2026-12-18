'use client';

import * as React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Scale, Wallet, Plus, Sparkles, Landmark, ArrowDownToLine, ArrowUp } from 'lucide-react';
import { format, startOfMonth, endOfMonth, subMonths, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useTransactions } from '@/hooks/useTransactions';
import { getTransactionSortTime, isCompletedLikeStatus, isTransactionInMonth } from '@/lib/transaction-helpers';
import { calculateTransactionMonthSummary } from '@/lib/transaction-month-summary';

// Importar componentes modernos
import { PageTransition, StaggerContainer, StaggerItem } from '@/components/ui/page-transition';
import { ModernCard, ModernCardHeader, ModernCardTitle, ModernCardContent } from '@/components/ui/modern-card';
import { ModernButton } from '@/components/ui/modern-button';
import { PageSkeleton } from '@/components/ui/loading-states';

// Importar componentes de dashboard
import { AiTips } from '@/components/dashboard/ai-tips';
import { ChartPanel3D } from '@/components/ui/chart-panel-3d';
import { Financial3DScene } from '@/components/ui/financial-3d-scene';
import { AccountingWaterfall2DChart, MonthlyEvolution2DChart, MonthlyPulse2DChart } from '@/components/analytics/financial-2d-charts';
import { monthlySeries } from '@/lib/home-dashboard';
import { dailyCashFlow } from '@/lib/financial-analysis';
import { CreditCardLimitsOverview } from '@/components/dashboard/credit-card-limits-overview';
import { UpcomingCreditCardBills } from '@/components/dashboard/upcoming-credit-card-bills';
import { CreditCardForecastChart } from '@/components/dashboard/credit-card-forecast-chart';
import { CreditCardSpendingComparison } from '@/components/dashboard/credit-card-spending-comparison';
import { DueDateAlerts } from '@/components/alerts/due-date-alerts';
import { AnalyticsSummary } from '@/components/analytics/analytics-summary';
import { useVehicleExpensesDB } from '@/hooks/useVehicleExpensesDB';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';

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

  // Calcular resumo contábil do mês com histórico cumulativo correto
  const { openingBalance, totalIncome, totalExpenses, monthlyNet, balance } =
    calculateTransactionMonthSummary(transactions, currentMonth);

  const monthCompletedTransactions = completedTransactions.filter((t) =>
    isTransactionInMonth(t.date, currentMonth)
  );

  const incomeCount = monthCompletedTransactions.filter(t => t.type === 'income').length;
  const expenseCount = monthCompletedTransactions.filter(t => t.type === 'expense').length;

  // Pegar as 5 transações mais recentes do mês (independente de fuso horário)
  const recentTransactions = transactions
    .filter((t) => isTransactionInMonth(t.date, currentMonth))
    .sort((a, b) => getTransactionSortTime(b.date) - getTransactionSortTime(a.date))
    .slice(0, 5);

  const monthlyVehicleExpenses = vehicleExpenses.filter((expense) =>
    isTransactionInMonth(expense.date, currentMonth)
  );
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

  const categoryTotals = monthCompletedTransactions
    .filter(transaction => transaction.type === 'expense')
    .reduce<Record<string, number>>((totals, transaction) => {
      const name = transaction.category?.name || 'Sem categoria';
      totals[name] = (totals[name] || 0) + Math.abs(transaction.amount);
      return totals;
    }, {});
  const monthlyResults = Array.from({ length: 6 }, (_, index) => {
    const month = subMonths(currentMonth, 5 - index);
    const value = completedTransactions
      .filter(transaction => isTransactionInMonth(transaction.date, month))
      .reduce((sum, transaction) => sum + getSignedAmount(transaction), 0);
    return { name: format(month, 'MMM/yy', { locale: ptBR }), value: Math.round(value * 100) / 100, color: value < 0 ? '#f43f5e' : '#0ea5e9' };
  });

  const sixMonthMatrix = Array.from({ length: 6 }, (_, index) => {
    const month = subMonths(currentMonth, 5 - index);
    const monthTxs = completedTransactions.filter((t) => isTransactionInMonth(t.date, month));
    const income = monthTxs
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    const expense = monthTxs
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    return {
      label: format(month, 'MMM/yy', { locale: ptBR }),
      income: Math.round(income * 100) / 100,
      expense: Math.round(expense * 100) / 100,
      net: Math.round((income - expense) * 100) / 100,
    };
  });

  const dailyPulseData = dailyCashFlow(transactions, format(currentMonth, 'yyyy-MM'));
  const twelveMonths = monthlySeries(transactions, currentMonth, 12).map((m) => ({
    label: `${m.label}/${m.key.slice(2, 4)}`,
    income: m.income,
    expense: m.expense,
    balance: m.balance,
  }));

  return (
    <PageTransition>
      <div className="w-full p-3 sm:p-4 md:p-6 lg:p-8 space-y-6">
        {/* Header no Padrão V2 Neon Glass */}
        <ZenV2ModuleHeader
          title="Dashboard Financeiro"
          subtitle="Visão geral integrada, indicadores e inteligência em tempo real"
          icon={Sparkles}
          iconColor="emerald"
          badge="Tempo Real"
        >
          {/* Seletor de Mês */}
          <div className="flex items-center gap-1.5 bg-slate-950/60 backdrop-blur-md rounded-2xl p-1 border border-white/10 shadow-inner">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => changeMonth('prev')}
              className="h-8 w-8 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="w-36 text-center font-bold text-xs capitalize px-1 text-white">
              {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
            </span>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => changeMonth('next')}
              className="h-8 w-8 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <button
            onClick={() => router.push('/transactions')}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Nova Transação</span>
          </button>
        </ZenV2ModuleHeader>

        {/* 4 Cards Neon Glass Exatos como no Mockup Oficial - Fluxo Contábil: Saldo Anterior -> Receitas -> Despesas -> Saldo Final */}
        <ZenV2KpiCards
          cards={[
            {
              title: 'Saldo Anterior',
              value: openingBalance,
              delta:
                openingBalance > 0
                  ? '+ Saldo positivo'
                  : openingBalance < 0
                  ? '- Saldo devedor'
                  : 'Saldo zerado',
              isPositiveDelta: openingBalance >= 0,
              foot: `Posição inicial de ${format(currentMonth, 'MMMM', { locale: ptBR })}`,
              icon: Landmark,
              variant: openingBalance > 0 ? 'cyan' : openingBalance < 0 ? 'rose' : 'cyan',
            },
            {
              title: 'Receitas do Mês',
              value: totalIncome,
              delta: `${incomeCount} entrada${incomeCount === 1 ? '' : 's'}`,
              isPositiveDelta: true,
              foot: 'Total creditado no período',
              icon: ArrowDownToLine,
              variant: 'emerald',
            },
            {
              title: 'Despesas do Mês',
              value: totalExpenses,
              delta: `${expenseCount} saída${expenseCount === 1 ? '' : 's'}`,
              isPositiveDelta: false,
              foot: 'Total debitado no período',
              icon: ArrowUp,
              variant: 'rose',
            },
            {
              title: 'Saldo Final',
              value: balance,
              delta:
                monthlyNet > 0
                  ? `+ R$ ${monthlyNet.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (Superávit)`
                  : monthlyNet < 0
                  ? `- R$ ${Math.abs(monthlyNet).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (Déficit)`
                  : 'R$ 0,00 (Neutro)',
              isPositiveDelta: balance >= 0,
              foot: 'Saldo Anterior + Receitas − Despesas',
              icon: Wallet,
              variant: balance >= 0 ? 'emerald' : 'rose',
            },
          ]}
        />

        {/* Evolução de 12 meses: a leitura mais direta de "estou melhorando?" */}
        <MonthlyEvolution2DChart data={twelveMonths} />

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

        <div className="grid min-w-0 gap-6 lg:grid-cols-2">
          <ChartPanel3D title="Resultado dos últimos 6 meses" description="Receitas menos despesas concluídas em cada mês, até o mês selecionado. Valores negativos indicam déficit." data={monthlyResults} allowPie={false} />
          <ChartPanel3D title="Composição das despesas" description="Participação de cada categoria nas despesas concluídas do mês selecionado." data={Object.entries(categoryTotals).sort(([, a], [, b]) => b - a).map(([name, value]) => ({ name, value }))} defaultView="pie" />
        </div>

        {/* Gráficos 2D com Efeitos Neon: Cascata Contábil + Pulso Diário */}
        <div className="grid min-w-0 gap-6 lg:grid-cols-2">
          <AccountingWaterfall2DChart
            openingBalance={openingBalance}
            totalIncome={totalIncome}
            totalExpenses={totalExpenses}
            balance={balance}
          />
          <MonthlyPulse2DChart data={dailyPulseData} />
        </div>

        {/* Matriz 3D WebGL Interativa (Three.js) */}
        <Financial3DScene
          title="Matriz Financeira 3D · Últimos 6 Meses"
          description="Explore em 3D a relação entre Receitas, Despesas e Resultado mensal. Arraste para rotacionar a cena."
          data={sixMonthMatrix}
        />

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

        <div className="grid min-w-0 gap-6 lg:grid-cols-2">
          <ChartPanel3D title="Despesas com veículos" description={`Distribuição por tipo no mês selecionado · ${vehicleExpenseTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`} data={vehicleExpenseRows.map(([name, value]) => ({ name, value }))} defaultView="pie" />
          <ChartPanel3D title="Manutenção por categoria" description="Compare os custos de manutenção registrados no mês selecionado." data={Object.entries(maintenanceRows).sort(([, a], [, b]) => b - a).map(([name, value]) => ({ name, value }))} />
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
