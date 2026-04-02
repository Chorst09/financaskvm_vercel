"use client";

import * as React from 'react';
import { ComparisonChart } from '@/components/analytics/comparison-chart';
import { MonthlyReport } from '@/components/analytics/monthly-report';
import { TrendsAnalysis } from '@/components/analytics/trends-analysis';
import { SmartAlerts } from '@/components/analytics/smart-alerts';
import { AIFinancialInsights } from '@/components/analytics/ai-financial-insights';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    BarChart3,
    TrendingUp,
    FileText,
    Activity,
    Calendar,
    Target,
    DollarSign,
    AlertTriangle,
    Download,
    RefreshCw
} from 'lucide-react';
import { useTransactions } from '@/hooks/useTransactions';
import { useForecasts } from '@/hooks/useForecasts';
import { startOfMonth, endOfMonth, parseISO, isWithinInterval } from 'date-fns';
import { isCompletedLikeStatus } from '@/lib/transaction-helpers';

export default function AnalyticsPage() {
    const [isLoading, setIsLoading] = React.useState(false);
    const [lastUpdated, setLastUpdated] = React.useState(new Date());

    const currentMonth = new Date();
    const currentMonthStart = startOfMonth(currentMonth).toISOString();
    const currentMonthEnd = endOfMonth(currentMonth).toISOString();
    
    const { transactions, loading: transactionsLoading } = useTransactions(currentMonthStart, currentMonthEnd);
    const { forecastItems, loading: forecastsLoading } = useForecasts();

    console.log('📊 [AnalyticsPage] Transações:', transactions.length, 'Previsões:', forecastItems.length);

    // Calcular estatísticas reais do dashboard
    const dashboardStats = React.useMemo(() => {
        // Calcular receitas e despesas do mês atual
        const monthlyIncome = transactions
            .filter(t => t.type === 'income' && isCompletedLikeStatus(t.status))
            .reduce((sum, t) => sum + t.amount, 0);

        const monthlyExpenses = transactions
            .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status))
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);

        const monthlySavings = monthlyIncome - monthlyExpenses;

        // Calcular previsões do mês atual
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(currentMonth);
        
        const monthForecasts = forecastItems.filter(f => {
            try {
                const forecastDate = parseISO(f.date);
                return f.type === 'expense' && 
                       isWithinInterval(forecastDate, { start: monthStart, end: monthEnd });
            } catch {
                return false;
            }
        });

        const forecastedExpenses = monthForecasts.reduce((sum, f) => sum + Math.abs(f.amount), 0);

        // Calcular precisão das previsões
        const predictionAccuracy = forecastedExpenses > 0 && monthlyExpenses > 0
            ? Math.min(100, (Math.min(forecastedExpenses, monthlyExpenses) / Math.max(forecastedExpenses, monthlyExpenses)) * 100)
            : 0;

        // Contar categorias controladas
        const categories = new Set(
            transactions
                .filter(t => t.category?.name)
                .map(t => t.category!.name)
        );
        const categoriesControlled = categories.size;

        // Contar alertas ativos (simulado baseado em dados)
        let activeAlerts = 0;
        if (monthlySavings < monthlyIncome * 0.1) activeAlerts++;
        if (predictionAccuracy < 70) activeAlerts++;
        if (monthlyExpenses > monthlyIncome) activeAlerts++;

        return [
            {
                title: 'Precisão das Previsões',
                value: `${predictionAccuracy.toFixed(1)}%`,
                change: predictionAccuracy >= 80 ? '+5.2%' : predictionAccuracy >= 60 ? '+1.1%' : '-2.3%',
                trend: predictionAccuracy >= 70 ? 'up' as const : 'down' as const,
                icon: Target,
                color: predictionAccuracy >= 80 ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400',
                bgColor: predictionAccuracy >= 80 ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
            },
            {
                title: 'Economia Realizada',
                value: `R$ ${monthlySavings.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                change: monthlySavings > 0 ? `+R$ ${Math.abs(monthlySavings * 0.1).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : `R$ ${Math.abs(monthlySavings * 0.1).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                trend: monthlySavings > 0 ? 'up' as const : 'down' as const,
                icon: DollarSign,
                color: monthlySavings > 0 ? 'text-blue-600 dark:text-blue-400' : 'text-red-600 dark:text-red-400',
                bgColor: monthlySavings > 0 ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
            },
            {
                title: 'Categorias Controladas',
                value: `${categoriesControlled} de ${Math.max(categoriesControlled, 5)}`,
                change: categoriesControlled >= 4 ? '+1' : '0',
                trend: categoriesControlled >= 4 ? 'up' as const : 'down' as const,
                icon: Activity,
                color: 'text-purple-600 dark:text-purple-400',
                bgColor: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800'
            },
            {
                title: 'Alertas Ativos',
                value: activeAlerts.toString(),
                change: activeAlerts <= 1 ? '-1' : '+1',
                trend: activeAlerts <= 1 ? 'down' as const : 'up' as const,
                icon: AlertTriangle,
                color: activeAlerts <= 1 ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400',
                bgColor: activeAlerts <= 1 ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
            }
        ];
    }, [transactions, forecastItems, currentMonth]);

    // Simular carregamento de dados
    const refreshData = async () => {
        setIsLoading(true);
        // Simular delay de API
        await new Promise(resolve => setTimeout(resolve, 1000));
        setLastUpdated(new Date());
        setIsLoading(false);
    };

    const isDataLoading = transactionsLoading || forecastsLoading;

    if (isDataLoading) {
        return (
            <div className="w-full p-4 sm:p-6 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-2xl sm:text-3xl font-bold font-headline flex items-center gap-2">
                            <BarChart3 className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                            Analytics Financeiro
                        </h1>
                        <p className="text-muted-foreground">
                            Análise completa dos seus dados financeiros com insights e tendências
                        </p>
                    </div>
                </div>
                
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="p-4 bg-blue-100 dark:bg-muted rounded-full mb-4 animate-pulse">
                        <BarChart3 className="h-12 w-12 text-blue-600 dark:text-muted-foreground" />
                    </div>
                    <p className="text-xl font-semibold mb-2 text-slate-900 dark:text-white">Carregando Analytics...</p>
                    <p className="text-sm text-slate-700 dark:text-muted-foreground max-w-md">
                        Processando suas transações e previsões para gerar insights inteligentes.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full p-8 space-y-6 p-4 sm:p-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl sm:text-3xl font-bold font-headline flex items-center gap-2 text-slate-900 dark:text-white">
                        <BarChart3 className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 dark:text-primary" />
                        Analytics Financeiro
                    </h1>
                    <p className="text-slate-700 dark:text-muted-foreground">
                        Análise completa dos seus dados financeiros com insights e tendências
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={refreshData}
                        disabled={isLoading}
                        className="gap-1 border-blue-300 dark:border-slate-600 text-slate-700 dark:text-gray-400 hover:bg-blue-50 dark:hover:bg-slate-700"
                    >
                        <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                        <span className="hidden xs:inline">Atualizar</span>
                    </Button>
                    <Button size="sm" className="gap-1 bg-blue-600 hover:bg-blue-700">
                        <Download className="h-4 w-4" />
                        <span className="hidden xs:inline">Exportar</span>
                    </Button>
                </div>
            </div>

            {/* Dashboard Stats */}
            <div className="w-full grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {dashboardStats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <Card key={index} className={`border-2 ${stat.bgColor}`}>
                            <CardContent className="p-3 sm:p-4">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-1">
                                        <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                                            {stat.title}
                                        </p>
                                        <p className={`text-lg sm:text-2xl font-bold ${stat.color}`}>
                                            {stat.value}
                                        </p>
                                        <div className="flex items-center gap-1">
                                            {stat.trend === 'up' ? (
                                                <TrendingUp className="h-3 w-3 text-green-500" />
                                            ) : (
                                                <TrendingUp className="h-3 w-3 text-red-500 rotate-180" />
                                            )}
                                            <span className={`text-xs font-medium ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                                                }`}>
                                                {stat.change}
                                            </span>
                                        </div>
                                    </div>
                                    <Icon className={`h-6 w-6 sm:h-8 sm:w-8 ${stat.color}`} />
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <AIFinancialInsights month={currentMonth} />

            {/* Última Atualização */}
            <div className="flex items-center justify-between text-sm text-slate-700 dark:text-muted-foreground">
                <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                        Última atualização: {lastUpdated.toLocaleString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        })}
                    </span>
                </div>
                <Badge variant="secondary" className="gap-1 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Dados atualizados
                </Badge>
            </div>

            {/* Analytics Tabs */}
            <Tabs defaultValue="comparison" className="w-full space-y-6">
                <TabsList className="grid w-full grid-cols-3 bg-blue-100 dark:bg-slate-800">
                    <TabsTrigger value="comparison" className="gap-1 text-xs sm:text-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-700 dark:text-gray-400">
                        <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4" />
                        <span className="hidden xs:inline">Comparação</span>
                    </TabsTrigger>
                    <TabsTrigger value="reports" className="gap-1 text-xs sm:text-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-700 dark:text-gray-400">
                        <FileText className="h-3 w-3 sm:h-4 sm:w-4" />
                        <span className="hidden xs:inline">Relatórios</span>
                    </TabsTrigger>
                    <TabsTrigger value="trends" className="gap-1 text-xs sm:text-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white text-slate-700 dark:text-gray-400">
                        <Activity className="h-3 w-3 sm:h-4 sm:w-4" />
                        <span className="hidden xs:inline">Tendências</span>
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="comparison" className="w-full space-y-6">
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5 text-blue-600 dark:text-primary" />
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Previsões vs Gastos Reais</h2>
                        </div>
                        <p className="text-slate-700 dark:text-muted-foreground text-sm">
                            Compare suas previsões com os gastos efetivos para avaliar a precisão do seu planejamento financeiro.
                        </p>
                    </div>
                    <ComparisonChart />

                    {/* Gráficos adicionais de comparação */}
                    <div className="w-full grid gap-6 lg:grid-cols-2">
                        <ComparisonChart
                            title="Tendência Linear"
                            type="line"
                        />
                        <ComparisonChart
                            title="Análise de Área"
                            type="area"
                        />
                    </div>
                </TabsContent>

                <TabsContent value="reports" className="w-full space-y-6">
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-blue-600 dark:text-primary" />
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Relatórios Detalhados</h2>
                        </div>
                        <p className="text-slate-700 dark:text-muted-foreground text-sm">
                            Relatórios mensais e anuais com análise completa das suas finanças, incluindo categorização de gastos e metas de economia.
                        </p>
                    </div>
                    <MonthlyReport />
                </TabsContent>

                <TabsContent value="trends" className="w-full space-y-6">
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Activity className="h-5 w-5 text-blue-600 dark:text-primary" />
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Análise de Tendências</h2>
                        </div>
                        <p className="text-slate-700 dark:text-muted-foreground text-sm">
                            Identifique padrões e tendências nos seus gastos por categoria ao longo do tempo para otimizar seu orçamento.
                        </p>
                    </div>
                    <TrendsAnalysis />
                </TabsContent>
            </Tabs>

            {/* Alertas Inteligentes */}
            <SmartAlerts />

            {/* Insights Rápidos */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <TrendingUp className="h-5 w-5 text-primary" />
                        Insights Rápidos
                    </CardTitle>
                    <CardDescription>
                        Principais descobertas baseadas na análise dos seus dados
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="w-full grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {/* Insight de Meta de Economia */}
                        {(() => {
                            const monthlyIncome = transactions
                                .filter(t => t.type === 'income' && isCompletedLikeStatus(t.status))
                                .reduce((sum, t) => sum + t.amount, 0);
                            const monthlyExpenses = transactions
                                .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status))
                                .reduce((sum, t) => sum + Math.abs(t.amount), 0);
                            const monthlySavings = monthlyIncome - monthlyExpenses;
                            const savingsRate = monthlyIncome > 0 ? (monthlySavings / monthlyIncome) * 100 : 0;
                            
                            if (savingsRate >= 15) {
                                return (
                                    <div className="p-4 rounded-lg border bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                                        <h4 className="font-semibold text-green-700 dark:text-green-300 mb-2">
                                            🎯 Meta de Economia
                                        </h4>
                                        <p className="text-sm text-green-600 dark:text-green-400">
                                            Você está economizando {savingsRate.toFixed(1)}% da sua renda. Excelente controle!
                                        </p>
                                    </div>
                                );
                            } else if (savingsRate > 0) {
                                return (
                                    <div className="p-4 rounded-lg border bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800">
                                        <h4 className="font-semibold text-orange-700 dark:text-orange-300 mb-2">
                                            💰 Economia Baixa
                                        </h4>
                                        <p className="text-sm text-orange-600 dark:text-orange-400">
                                            Taxa de economia: {savingsRate.toFixed(1)}%. Considere revisar seus gastos.
                                        </p>
                                    </div>
                                );
                            } else {
                                return (
                                    <div className="p-4 rounded-lg border bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
                                        <h4 className="font-semibold text-red-700 dark:text-red-300 mb-2">
                                            ⚠️ Gastos Acima da Renda
                                        </h4>
                                        <p className="text-sm text-red-600 dark:text-red-400">
                                            Você gastou R$ {Math.abs(monthlySavings).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} a mais que sua renda.
                                        </p>
                                    </div>
                                );
                            }
                        })()}

                        {/* Insight de Categoria Destaque */}
                        {(() => {
                            const categoryTotals: Record<string, number> = {};
                            transactions
                                .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status) && t.category?.name)
                                .forEach(t => {
                                    const categoryName = t.category!.name;
                                    categoryTotals[categoryName] = (categoryTotals[categoryName] || 0) + Math.abs(t.amount);
                                });

                            const topCategory = Object.entries(categoryTotals)
                                .sort(([,a], [,b]) => b - a)[0];

                            if (topCategory) {
                                const totalExpenses = Object.values(categoryTotals).reduce((sum, val) => sum + val, 0);
                                const percentage = totalExpenses > 0 ? (topCategory[1] / totalExpenses) * 100 : 0;
                                
                                return (
                                    <div className="p-4 rounded-lg border bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                                        <h4 className="font-semibold text-blue-700 dark:text-blue-300 mb-2">
                                            📊 Categoria Destaque
                                        </h4>
                                        <p className="text-sm text-blue-600 dark:text-blue-400">
                                            {topCategory[0]} representa {percentage.toFixed(1)}% dos seus gastos (R$ {topCategory[1].toLocaleString('pt-BR', { minimumFractionDigits: 2 })}).
                                        </p>
                                    </div>
                                );
                            } else {
                                return (
                                    <div className="p-4 rounded-lg border bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700">
                                        <h4 className="font-semibold text-gray-700 dark:text-gray-200 mb-2">
                                            📊 Sem Dados de Categoria
                                        </h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Adicione categorias às suas transações para ver insights detalhados.
                                        </p>
                                    </div>
                                );
                            }
                        })()}

                        {/* Insight de Precisão das Previsões */}
                        {(() => {
                            const monthStart = startOfMonth(currentMonth);
                            const monthEnd = endOfMonth(currentMonth);
                            
                            const monthForecasts = forecastItems.filter(f => {
                                try {
                                    const forecastDate = parseISO(f.date);
                                    return f.type === 'expense' && 
                                           isWithinInterval(forecastDate, { start: monthStart, end: monthEnd });
                                } catch {
                                    return false;
                                }
                            });

                            const forecastedExpenses = monthForecasts.reduce((sum, f) => sum + Math.abs(f.amount), 0);
                            const actualExpenses = transactions
                                .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status))
                                .reduce((sum, t) => sum + Math.abs(t.amount), 0);

                            if (forecastedExpenses > 0 && actualExpenses > 0) {
                                const accuracy = Math.min(100, (Math.min(forecastedExpenses, actualExpenses) / Math.max(forecastedExpenses, actualExpenses)) * 100);
                                
                                if (accuracy >= 80) {
                                    return (
                                        <div className="p-4 rounded-lg border bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                                            <h4 className="font-semibold text-green-700 dark:text-green-300 mb-2">
                                                🎯 Previsões Precisas
                                            </h4>
                                            <p className="text-sm text-green-600 dark:text-green-400">
                                                Suas previsões estão {accuracy.toFixed(1)}% precisas. Excelente planejamento!
                                            </p>
                                        </div>
                                    );
                                } else {
                                    return (
                                        <div className="p-4 rounded-lg border bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800">
                                            <h4 className="font-semibold text-orange-700 dark:text-orange-300 mb-2">
                                                📈 Ajustar Previsões
                                            </h4>
                                            <p className="text-sm text-orange-600 dark:text-orange-400">
                                                Precisão atual: {accuracy.toFixed(1)}%. Considere revisar suas estimativas.
                                            </p>
                                        </div>
                                    );
                                }
                            } else {
                                return (
                                    <div className="p-4 rounded-lg border bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                                        <h4 className="font-semibold text-blue-700 dark:text-blue-300 mb-2">
                                            📋 Criar Previsões
                                        </h4>
                                        <p className="text-sm text-blue-600 dark:text-blue-400">
                                            Adicione previsões para comparar com seus gastos reais e melhorar o planejamento.
                                        </p>
                                    </div>
                                );
                            }
                        })()}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
