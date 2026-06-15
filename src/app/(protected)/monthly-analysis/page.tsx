// @ts-nocheck

"use client";

import * as React from 'react';
import {
  startOfMonth,
  endOfMonth,
  subMonths,
  addMonths,
  format,
  parseISO,
  isWithinInterval,
  isAfter
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, PiggyBank, LineChart, Scale, BarChart3, AlertCircle } from 'lucide-react';

import { useTransactions } from '@/hooks/useTransactions';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useForecasts } from '@/hooks/useForecasts';
import { useFinancialGoalsDB } from '@/hooks/useFinancialGoalsDB';
import { useFinancialGoalContributionsAllDB } from '@/hooks/useFinancialGoalContributionsAllDB';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { BankLogo } from '@/components/layout/BankLogo';
import { Separator } from '@/components/ui/separator';
import { MonthlySpendingBreakdown } from '@/components/monthly-analysis/monthly-spending-breakdown';
import { MonthlyTrendsChart } from '@/components/monthly-analysis/monthly-trends-chart';
import { MonthlyInsights } from '@/components/monthly-analysis/monthly-insights';
import { MonthlyGoalsProgress } from '@/components/monthly-analysis/monthly-goals-progress';
import { isCompletedLikeStatus } from '@/lib/transaction-helpers';

interface AccountBalance {
  accountId: string;
  bankName: string;
  initialBalance: number;
  finalBalance: number;
  difference: number;
}

export default function MonthlyAnalysisPage() {
  const [currentMonth, setCurrentMonth] = React.useState<Date>(() => startOfMonth(new Date()));

  const { transactions = [] } = useTransactions() || {};
  const { accounts: bankAccounts = [] } = useBankAccounts() || {};
  const { forecastItems = [] } = useForecasts() || {};
  const { goals: financialGoalsDB = [] } = useFinancialGoalsDB();
  const { contributions: goalContributionsDB = [] } = useFinancialGoalContributionsAllDB();

  // Adaptar dados do banco para o formato esperado (compatibilidade com componente atual)
  const goalContributions = React.useMemo(() => (
    goalContributionsDB.map(c => ({
      id: c.id,
      goalId: c.goalId,
      date: c.date,
      // Mantém compatibilidade com a lógica existente (entrada positiva, retirada negativa)
      amount: c.type === 'withdrawal' ? -Math.abs(c.amount) : Math.abs(c.amount),
    }))
  ), [goalContributionsDB]);

  const financialGoals = React.useMemo(() => (
    financialGoalsDB.map(g => ({
      id: g.id,
      name: g.name,
      targetAmount: g.targetAmount,
      startDate: g.startDate,
      endDate: g.deadline,
    }))
  ), [financialGoalsDB]);

  const period = React.useMemo(() => ({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  }), [currentMonth]);

  const analysisData = React.useMemo(() => {
    // Helper function to safely parse dates
    const safeParseDateISO = (dateString: string) => {
      try {
        if (!dateString) return null;
        const parsed = parseISO(dateString);
        return isNaN(parsed.getTime()) ? null : parsed;
      } catch {
        return null;
      }
    };

    // Realized
    const completedTransactions = transactions.filter(t => isCompletedLikeStatus(t.status));
    const periodTransactions = completedTransactions.filter(t => {
      const date = safeParseDateISO(t.date);
      return date && isWithinInterval(date, period);
    });
    const realizedIncome = periodTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const getCategoryName = (transaction: any) => transaction.category?.name || transaction.category || 'Sem categoria';
    const investmentExpenses = periodTransactions.filter(t => getCategoryName(t) === 'Investimentos (saída)').reduce((acc, t) => acc + Math.abs(t.amount), 0);
    const realizedExpenses = periodTransactions.filter(t => t.type === 'expense' && getCategoryName(t) !== 'Investimentos (saída)').reduce((acc, t) => acc + Math.abs(t.amount), 0);
    const goalContributionsInPeriod = goalContributions.filter(c => {
      const date = safeParseDateISO(c.date);
      return c.amount > 0 && date && isWithinInterval(date, period);
    }).reduce((acc, c) => acc + c.amount, 0);
    const periodBalance = realizedIncome - (realizedExpenses + investmentExpenses + goalContributionsInPeriod);

    // Pending
    const periodForecasts = forecastItems.filter(f => {
      const date = safeParseDateISO(f.date);
      return date && startOfMonth(date).getTime() === period.start.getTime();
    });
    const pendingIncome = periodForecasts.filter(f => f.type === 'income').reduce((acc, f) => acc + f.amount, 0);
    const pendingExpenses = periodForecasts.filter(f => f.type === 'expense').reduce((acc, f) => acc + Math.abs(f.amount), 0);

    // Bank Balances
    const accountBalances: AccountBalance[] = bankAccounts.map(account => {
      const accountTransactions = completedTransactions.filter(t => t.bankAccountId === account.id);
      
      const netChangeSincePeriodEnd = accountTransactions
        .filter(t => {
          const date = safeParseDateISO(t.date);
          return date && isAfter(date, period.end);
        })
        .reduce((acc, t) => acc + t.amount, 0);
        
      const finalBalance = account.balance - netChangeSincePeriodEnd;
      
      const netChangeDuringPeriod = periodTransactions
        .filter(t => t.bankAccountId === account.id)
        .reduce((acc, t) => acc + t.amount, 0);
        
      const initialBalance = finalBalance - netChangeDuringPeriod;
      
      return {
        accountId: account.id,
        bankName: account.bankName,
        initialBalance,
        finalBalance,
        difference: finalBalance - initialBalance,
      };
    });

    const totalInitialBalance = accountBalances.reduce((acc, ab) => acc + ab.initialBalance, 0);
    const totalFinalBalance = accountBalances.reduce((acc, ab) => acc + ab.finalBalance, 0);
    const totalDifference = totalFinalBalance - totalInitialBalance;

    return {
      realizedIncome,
      realizedExpenses,
      investmentExpenses,
      goalContributionsInPeriod,
      periodBalance,
      pendingIncome,
      pendingExpenses,
      accountBalances,
      totalInitialBalance,
      totalFinalBalance,
      totalDifference
    };

  }, [transactions, bankAccounts, forecastItems, goalContributions, period]);

  const normalizedTransactions = React.useMemo(() => (
    transactions
      .filter(t => isCompletedLikeStatus(t.status))
      .map(t => ({
        ...t,
        category: t.category?.name || 'Sem categoria',
      }))
  ), [transactions]);

  const changeMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1));
  };
  
  const formatCurrency = (value: number) => {
    const isNegative = value < 0;
    const absValue = Math.abs(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    return isNegative ? `- ${absValue}` : absValue;
  };

  return (
    <div className="w-full p-8 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-slate-900 dark:bg-gradient-to-r dark:from-blue-600 dark:to-purple-600 dark:bg-clip-text dark:text-transparent">
            Análise Mensal
          </h1>
          <p className="text-slate-700 dark:text-muted-foreground mt-1">
            Visão completa das suas finanças do mês
          </p>
        </div>
        <div className="flex items-center gap-2 border border-blue-300 dark:border-slate-600 rounded-lg p-1 bg-blue-50 dark:bg-muted shadow-sm">
          <Button variant="ghost" size="icon" onClick={() => changeMonth('prev')} className="text-blue-600 dark:text-white hover:bg-blue-100 dark:hover:bg-slate-700">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <span className="w-40 text-center font-semibold capitalize text-slate-900 dark:text-white">
            {currentMonth ? format(currentMonth, 'MMMM yyyy', { locale: ptBR }) : ''}
          </span>
          <Button variant="ghost" size="icon" onClick={() => changeMonth('next')} className="text-blue-600 dark:text-white hover:bg-blue-100 dark:hover:bg-slate-700">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-blue-100 dark:bg-slate-800">
          <TabsTrigger value="overview" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-700 dark:text-gray-400">
            <BarChart3 className="h-4 w-4" />
            Visão Geral
          </TabsTrigger>
          <TabsTrigger value="analysis" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-700 dark:text-gray-400">
            <LineChart className="h-4 w-4" />
            Análise
          </TabsTrigger>
          <TabsTrigger value="goals" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-700 dark:text-gray-400">
            <PiggyBank className="h-4 w-4" />
            Metas
          </TabsTrigger>
          <TabsTrigger value="accounts" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-700 dark:text-gray-400">
            <Scale className="h-4 w-4" />
            Contas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="w-full space-y-6">
          <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Resumo Card */}
            <Card className="lg:col-span-1 shadow-lg border bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-slate-900 text-slate-900 dark:text-white border-blue-200 dark:border-slate-700">
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2 text-slate-900 dark:text-white">
                  <Scale className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  Resumo do Mês
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="space-y-2 p-4 bg-blue-50 dark:bg-slate-700/90 backdrop-blur-sm rounded-lg border border-blue-200 dark:border-slate-600">
                    <h3 className="font-semibold text-base mb-3 text-slate-900 dark:text-white">Realizado</h3>
                    <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300"><TrendingUp size={16} /> Ganhos</span>
                        <span className="font-medium text-green-600 dark:text-green-400">{formatCurrency(analysisData.realizedIncome)}</span>
                    </div>
                     <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300"><TrendingDown size={16} /> Gastos</span>
                        <span className="font-medium text-red-600 dark:text-red-400">{formatCurrency(analysisData.realizedExpenses)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300"><LineChart size={16} /> Investimentos</span>
                        <span className="font-medium text-purple-600 dark:text-purple-400">{formatCurrency(analysisData.investmentExpenses)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300"><PiggyBank size={16} /> Guardado (Metas)</span>
                        <span className="font-medium text-blue-600 dark:text-blue-400">{formatCurrency(analysisData.goalContributionsInPeriod)}</span>
                    </div>
                    <Separator className="my-3" />
                     <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300"><Scale size={16} /> Balanço do Período</span>
                        <span className={cn("font-semibold", analysisData.periodBalance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
                            {formatCurrency(analysisData.periodBalance)}
                        </span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300"><PiggyBank size={16} /> Saldo Mês Anterior</span>
                        <span className={cn("font-medium", analysisData.totalInitialBalance >= 0 ? 'text-slate-900 dark:text-white' : 'text-red-600 dark:text-red-400')}>
                            {formatCurrency(analysisData.totalInitialBalance)}
                        </span>
                    </div>
                    <Separator className="my-3" />
                    <div className="flex justify-between items-center font-bold text-base p-2 bg-gradient-to-r from-blue-200 dark:from-slate-600 to-blue-100 dark:to-slate-500 rounded-lg">
                        <span className="text-slate-900 dark:text-white">Saldo Final do Mês</span>
                        <span className={cn((analysisData.totalInitialBalance + analysisData.periodBalance) >= 0 ? 'text-green-600 dark:text-green-300' : 'text-red-600 dark:text-red-300')}>
                            {formatCurrency(analysisData.totalInitialBalance + analysisData.periodBalance)}
                        </span>
                    </div>
                </div>
                
                <div className="space-y-2 p-4 bg-blue-50 dark:bg-slate-700/90 backdrop-blur-sm rounded-lg border border-blue-200 dark:border-slate-600">
                     <h3 className="font-semibold text-base mb-3 text-slate-900 dark:text-white">Pendente</h3>
                     <div className="flex justify-between items-center">
                        <span className="text-slate-700 dark:text-slate-300">A Receber</span>
                        <span className="font-medium text-green-600 dark:text-green-400">{formatCurrency(analysisData.pendingIncome)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-slate-700 dark:text-slate-300">A Pagar</span>
                        <span className="font-medium text-red-600 dark:text-red-400">{formatCurrency(analysisData.pendingExpenses)}</span>
                    </div>
                </div>
              </CardContent>
            </Card>

            {/* Insights */}
            <div className="lg:col-span-2">
              <MonthlyInsights 
                transactions={normalizedTransactions}
                currentMonth={currentMonth}
                totalBalance={analysisData.totalFinalBalance}
                periodBalance={analysisData.periodBalance}
              />
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MonthlySpendingBreakdown transactions={normalizedTransactions.filter(t => {
              const date = t.date ? parseISO(t.date) : null;
              return date && !isNaN(date.getTime()) && isWithinInterval(date, period);
            })} />
            <MonthlyTrendsChart transactions={normalizedTransactions} currentMonth={currentMonth} />
          </div>
        </TabsContent>

        <TabsContent value="analysis" className="w-full space-y-6">
          <MonthlyTrendsChart transactions={normalizedTransactions} currentMonth={currentMonth} />
          <MonthlySpendingBreakdown transactions={normalizedTransactions.filter(t => {
            const date = t.date ? parseISO(t.date) : null;
            return date && !isNaN(date.getTime()) && isWithinInterval(date, period);
          })} />
        </TabsContent>

        <TabsContent value="goals" className="w-full space-y-6">
          <MonthlyGoalsProgress 
            goalContributions={goalContributions}
            financialGoals={financialGoals}
            period={period}
          />
        </TabsContent>

        <TabsContent value="accounts" className="w-full space-y-6">
          <Card className="shadow-lg bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-slate-900 text-slate-900 dark:text-white border-blue-200 dark:border-slate-700">
              <CardHeader>
                  <CardTitle className="font-headline flex items-center gap-2 text-slate-900 dark:text-white">
                    <Scale className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    Evolução de Saldo em Contas
                  </CardTitle>
                  <CardDescription className="text-slate-700 dark:text-slate-300">
                      Saldo inicial vs. final de {currentMonth && period.start && period.end ? `${format(period.start, 'dd/MM/yyyy', { locale: ptBR })} a ${format(period.end, 'dd/MM/yyyy', { locale: ptBR })}` : ''}.
                  </CardDescription>
              </CardHeader>
              <CardContent>
                  {analysisData.accountBalances.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-slate-600 dark:text-slate-400 mb-2">Nenhuma conta bancária encontrada.</p>
                      <p className="text-sm text-slate-500 dark:text-slate-500">Cadastre contas bancárias para visualizar a evolução de saldo.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {analysisData.accountBalances.map(acc => {
                        const bankAccount = bankAccounts.find(ba => ba.id === acc.accountId);
                        const isUsingLimit = bankAccount?.accountLimit && acc.finalBalance < 0;
                        const limitUsagePercentage = bankAccount?.accountLimit ? 
                          Math.abs(acc.finalBalance) / bankAccount.accountLimit * 100 : 0;
                        const isNearLimit = limitUsagePercentage > 80;
                        const isOverLimit = limitUsagePercentage > 100;
                        
                        return (
                          <div key={acc.accountId} className={cn(
                            "border rounded-lg p-4 bg-blue-50 dark:bg-slate-700/50",
                            isOverLimit ? "border-red-400 dark:border-red-500 bg-red-50 dark:bg-red-900/20" : 
                            isNearLimit ? "border-yellow-400 dark:border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20" : 
                            "border-blue-200 dark:border-slate-600"
                          )}>
                            {/* Header da conta */}
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <BankLogo 
                                  logoKey={bankAccount?.logoKey} 
                                  photoUrl={bankAccount?.photoUrl}
                                  className="h-8 w-8"
                                />
                                <div>
                                  <h3 className="font-semibold text-slate-900 dark:text-white text-lg">
                                    {bankAccount?.bankName || acc.bankName}
                                  </h3>
                                  <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                                    <span className="capitalize">
                                      {bankAccount?.accountType === 'checking' ? 'Conta Corrente' :
                                       bankAccount?.accountType === 'savings' ? 'Conta Poupança' :
                                       bankAccount?.accountType === 'investment' ? 'Conta Investimento' :
                                       bankAccount?.accountType || 'Conta'}
                                    </span>
                                    {bankAccount?.accountNumber && (
                                      <>
                                        <span>•</span>
                                        <span>****{bankAccount.accountNumber.slice(-4)}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                              
                              {/* Alertas de limite */}
                              {isUsingLimit && (
                                <div className="flex flex-col items-end gap-1">
                                  {isOverLimit ? (
                                    <div className="flex items-center gap-1 text-red-600 dark:text-red-400 text-sm font-medium">
                                      <AlertCircle className="h-4 w-4" />
                                      Limite Excedido
                                    </div>
                                  ) : isNearLimit ? (
                                    <div className="flex items-center gap-1 text-yellow-600 dark:text-yellow-400 text-sm font-medium">
                                      <AlertCircle className="h-4 w-4" />
                                      Próximo ao Limite
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1 text-orange-600 dark:text-orange-400 text-sm font-medium">
                                      <AlertCircle className="h-4 w-4" />
                                      Usando Limite
                                    </div>
                                  )}
                                  <span className="text-xs text-slate-600 dark:text-slate-400">
                                    {limitUsagePercentage.toFixed(1)}% do limite
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Grid de informações */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                              <div className="bg-white dark:bg-slate-800 rounded-lg p-3 border border-blue-200 dark:border-slate-600">
                                <div className="text-xs text-slate-600 dark:text-slate-400 mb-1">Saldo Inicial</div>
                                <div className={cn("font-semibold text-lg", 
                                  acc.initialBalance >= 0 ? "text-slate-900 dark:text-slate-200" : "text-red-600 dark:text-red-400"
                                )}>
                                  {formatCurrency(acc.initialBalance)}
                                </div>
                              </div>
                              
                              <div className="bg-white dark:bg-slate-800 rounded-lg p-3 border border-blue-200 dark:border-slate-600">
                                <div className="text-xs text-slate-600 dark:text-slate-400 mb-1">Saldo Final</div>
                                <div className={cn("font-semibold text-lg", 
                                  acc.finalBalance >= 0 ? "text-slate-900 dark:text-slate-200" : "text-red-600 dark:text-red-400"
                                )}>
                                  {formatCurrency(acc.finalBalance)}
                                </div>
                              </div>
                              
                              <div className="bg-white dark:bg-slate-800 rounded-lg p-3 border border-blue-200 dark:border-slate-600">
                                <div className="text-xs text-slate-600 dark:text-slate-400 mb-1">Variação</div>
                                <div className={cn("font-semibold text-lg flex items-center gap-1", 
                                  acc.difference > 0 ? "text-green-600 dark:text-green-400" : 
                                  acc.difference < 0 ? "text-red-600 dark:text-red-400" : "text-slate-600 dark:text-slate-400"
                                )}>
                                  {acc.difference > 0 ? (
                                    <TrendingUp className="h-4 w-4" />
                                  ) : acc.difference < 0 ? (
                                    <TrendingDown className="h-4 w-4" />
                                  ) : null}
                                  {formatCurrency(acc.difference)}
                                </div>
                              </div>
                            </div>

                            {/* Informações do limite */}
                            {bankAccount?.accountLimit && (
                              <div className="bg-white dark:bg-slate-800/50 rounded-lg p-3 border border-blue-200 dark:border-slate-600">
                                <div className="flex justify-between items-center mb-2">
                                  <span className="text-sm text-slate-700 dark:text-slate-300">Limite da Conta</span>
                                  <span className="text-sm font-medium text-slate-900 dark:text-slate-200">
                                    {formatCurrency(bankAccount.accountLimit)}
                                  </span>
                                </div>
                                
                                {acc.finalBalance < 0 && (
                                  <>
                                    <div className="w-full bg-slate-300 dark:bg-slate-700 rounded-full h-2 mb-2">
                                      <div 
                                        className={cn("h-2 rounded-full transition-all", 
                                          isOverLimit ? "bg-red-500" : 
                                          isNearLimit ? "bg-yellow-500" : "bg-orange-500"
                                        )}
                                        style={{ width: `${Math.min(limitUsagePercentage, 100)}%` }}
                                      />
                                    </div>
                                    <div className="flex justify-between text-xs">
                                      <span className="text-slate-600 dark:text-slate-400">
                                        Disponível: {formatCurrency(bankAccount.accountLimit + acc.finalBalance)}
                                      </span>
                                      <span className={cn(
                                        isOverLimit ? "text-red-600 dark:text-red-400" : 
                                        isNearLimit ? "text-yellow-600 dark:text-yellow-400" : "text-orange-600 dark:text-orange-400"
                                      )}>
                                        {limitUsagePercentage.toFixed(1)}% usado
                                      </span>
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                      
                      {/* Resumo total */}
                      <div className="border-t border-blue-200 dark:border-slate-600 pt-4 mt-6">
                        <div className="bg-blue-100 dark:bg-slate-700 rounded-lg p-4 border border-blue-200 dark:border-slate-600">
                          <h3 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                            <Scale className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            Resumo Total
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="text-center">
                              <div className="text-xs text-slate-700 dark:text-slate-400 mb-1">Saldo Inicial Total</div>
                              <div className={cn("font-semibold text-lg", 
                                analysisData.totalInitialBalance >= 0 ? "text-slate-900 dark:text-slate-200" : "text-red-600 dark:text-red-400"
                              )}>
                                {formatCurrency(analysisData.totalInitialBalance)}
                              </div>
                            </div>
                            
                            <div className="text-center">
                              <div className="text-xs text-slate-700 dark:text-slate-400 mb-1">Saldo Final Total</div>
                              <div className={cn("font-semibold text-lg", 
                                analysisData.totalFinalBalance >= 0 ? "text-slate-900 dark:text-slate-200" : "text-red-600 dark:text-red-400"
                              )}>
                                {formatCurrency(analysisData.totalFinalBalance)}
                              </div>
                            </div>
                            
                            <div className="text-center">
                              <div className="text-xs text-slate-700 dark:text-slate-400 mb-1">Variação Total</div>
                              <div className={cn("font-semibold text-lg flex items-center justify-center gap-1", 
                                analysisData.totalDifference > 0 ? "text-green-600 dark:text-green-400" : 
                                analysisData.totalDifference < 0 ? "text-red-600 dark:text-red-400" : "text-slate-600 dark:text-slate-400"
                              )}>
                                {analysisData.totalDifference > 0 ? (
                                  <TrendingUp className="h-4 w-4" />
                                ) : analysisData.totalDifference < 0 ? (
                                  <TrendingDown className="h-4 w-4" />
                                ) : null}
                                {formatCurrency(analysisData.totalDifference)}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
              </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
