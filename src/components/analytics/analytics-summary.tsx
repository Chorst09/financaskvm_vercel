"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import {
    TrendingUp,
    TrendingDown,
    Target,
    BarChart3,
    ArrowRight,
    AlertCircle,
    CheckCircle
} from 'lucide-react';
import Link from 'next/link';
import { useForecasts } from '@/hooks/useForecasts';
import { useTransactions } from '@/hooks/useTransactions';
import { startOfMonth, endOfMonth, subMonths, format, parseISO, isWithinInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { isCompletedLikeStatus } from '@/lib/transaction-helpers';

interface AnalyticsSummaryProps {
    className?: string;
    // Permite alinhar o resumo com o "mes selecionado" (ex: no Dashboard).
    month?: Date;
}

export function AnalyticsSummary({ className, month }: AnalyticsSummaryProps) {
    const { forecastItems } = useForecasts();
    const selectedMonth = month ?? new Date();
    const rangeStartDate = startOfMonth(subMonths(selectedMonth, 5)).toISOString();
    const rangeEndDate = endOfMonth(selectedMonth).toISOString();
    const { transactions, loading } = useTransactions(rangeStartDate, rangeEndDate);

    console.log('📊 [Analytics] Transações carregadas:', transactions.length, 'Loading:', loading);
    console.log('📊 [Analytics] Previsões carregadas:', forecastItems.length);

    // Calcular dados reais
    const summaryData = React.useMemo(() => {
        const currentMonthStart = startOfMonth(selectedMonth);
        const currentMonthEnd = endOfMonth(selectedMonth);
        const previousMonthStart = startOfMonth(subMonths(selectedMonth, 1));
        const previousMonthEnd = endOfMonth(subMonths(selectedMonth, 1));

        const currentMonthTransactions = transactions.filter(t => {
            try {
                const transactionDate = parseISO(t.date);
                return isWithinInterval(transactionDate, { start: currentMonthStart, end: currentMonthEnd });
            } catch {
                return false;
            }
        });

        const previousMonthTransactions = transactions.filter(t => {
            try {
                const transactionDate = parseISO(t.date);
                return isWithinInterval(transactionDate, { start: previousMonthStart, end: previousMonthEnd });
            } catch {
                return false;
            }
        });

        // Calcular receitas e despesas do mês
        const monthlyIncome = currentMonthTransactions
            .filter(t => t.type === 'income' && isCompletedLikeStatus(t.status))
            .reduce((sum, t) => sum + t.amount, 0);

        const monthlyExpenses = currentMonthTransactions
            .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status))
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);

        const previousMonthExpenses = previousMonthTransactions
            .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status))
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);

        const monthlySavings = monthlyIncome - monthlyExpenses;

        // Calcular previsões do mês
        const monthStart = currentMonthStart;
        const monthEnd = currentMonthEnd;
        
        const monthForecasts = forecastItems.filter(f => {
            try {
                const forecastDate = parseISO(f.date);
                return isWithinInterval(forecastDate, { start: monthStart, end: monthEnd });
            } catch {
                return false;
            }
        });

        const forecastedIncome = monthForecasts
            .filter(f => f.type === 'income')
            .reduce((sum, f) => sum + f.amount, 0);

        const forecastedExpenses = monthForecasts
            .filter(f => f.type === 'expense')
            .reduce((sum, f) => sum + Math.abs(f.amount), 0);

        // Calcular precisão das previsões
        const incomePrecision = forecastedIncome > 0 
            ? Math.min(100, (monthlyIncome / forecastedIncome) * 100)
            : 0;
        const expensePrecision = forecastedExpenses > 0
            ? Math.min(100, (monthlyExpenses / forecastedExpenses) * 100)
            : 0;
        const predictionAccuracy = (incomePrecision + expensePrecision) / 2;

        // Contar categorias
        const categories = new Set(
            currentMonthTransactions
                .filter(t => t.category?.name)
                .map(t => t.category!.name)
        );
        const categoriesControlled = categories.size;
        const totalCategories = Math.max(categoriesControlled, 5);

        // Calcular tendência (comparar com mês anterior)
        const trendPercentage =
            previousMonthExpenses > 0
                ? (Math.abs(monthlyExpenses - previousMonthExpenses) / previousMonthExpenses) * 100
                : 0;
        
        // Meta de economia (pode ser configurável no futuro)
        const savingsGoal = forecastedIncome > 0 ? forecastedIncome * 0.2 : 2000;

        return {
            predictionAccuracy: predictionAccuracy || 0,
            monthlySavings: monthlySavings || 0,
            savingsGoal,
            categoriesControlled,
            totalCategories,
            monthlyTrend: monthlyExpenses > previousMonthExpenses ? 'up' as const : 'down' as const,
            trendPercentage,
            forecastedIncome,
            forecastedExpenses,
            monthlyIncome,
            monthlyExpenses
        };
    }, [transactions, forecastItems, selectedMonth]);

    // Dados para mini gráficos - últimos 6 meses
    const monthlyData = React.useMemo(() => {
        const data = [];
        for (let i = 5; i >= 0; i--) {
            const month = subMonths(selectedMonth, i);
            const monthName = format(month, 'MMM', { locale: ptBR });
            const monthStart = startOfMonth(month);
            const monthEnd = endOfMonth(month);
            
            // Calcular gastos do mês específico
            const monthTransactions = transactions.filter(t => {
                try {
                    const transactionDate = parseISO(t.date);
                    return isWithinInterval(transactionDate, { start: monthStart, end: monthEnd });
                } catch {
                    return false;
                }
            });
            
            const value = monthTransactions
                .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status))
                .reduce((sum, t) => sum + Math.abs(t.amount), 0);
            
            data.push({ month: monthName, value: value || 0 });
        }
        return data;
    }, [transactions, selectedMonth]);

    // Dados por categoria
    const categoryData = React.useMemo(() => {
        const categoryTotals: Record<string, number> = {};
        
        transactions
            .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status) && t.category?.name)
            .forEach(t => {
                const categoryName = t.category!.name;
                categoryTotals[categoryName] = (categoryTotals[categoryName] || 0) + Math.abs(t.amount);
            });

        const colors = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899'];
        
        return Object.entries(categoryTotals)
            .map(([name, value], index) => ({
                name,
                value,
                color: colors[index % colors.length]
            }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5);
    }, [transactions]);

    const savingsProgress = summaryData.savingsGoal > 0 
        ? (summaryData.monthlySavings / summaryData.savingsGoal) * 100 
        : 0;

    // Se não houver dados, não mostrar o componente
    const hasData = transactions.length > 0 || forecastItems.length > 0;

    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5 text-primary" />
                        Resumo Analytics
                    </CardTitle>
                    <CardDescription>
                        Principais métricas e insights dos seus dados financeiros
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="p-4 bg-muted rounded-full mb-4 animate-pulse">
                            <BarChart3 className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <p className="text-lg font-semibold mb-2">Carregando dados...</p>
                        <p className="text-sm text-muted-foreground max-w-md">
                            Sincronizando suas transações e previsões.
                        </p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!hasData) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5 text-primary" />
                        Resumo Analytics
                    </CardTitle>
                    <CardDescription>
                        Principais métricas e insights dos seus dados financeiros
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="p-4 bg-muted rounded-full mb-4">
                            <BarChart3 className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <p className="text-lg font-semibold mb-2">Nenhum dado disponível</p>
                        <p className="text-sm text-muted-foreground max-w-md">
                            Comece adicionando transações e previsões para ver suas métricas e insights financeiros aqui.
                        </p>
                        <div className="flex gap-3 mt-6">
                            <Link href="/transactions">
                                <Button variant="default">
                                    Adicionar Transação
                                </Button>
                            </Link>
                            <Link href="/forecasts">
                                <Button variant="outline">
                                    Criar Previsão
                                </Button>
                            </Link>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className={className}>
            <div className="grid gap-4 sm:gap-6">
                {/* Header */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold font-headline flex items-center gap-2">
                            <BarChart3 className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                            Resumo Analytics
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Principais métricas e insights dos seus dados financeiros
                        </p>
                    </div>
                    <Link href="/analytics">
                        <Button size="sm" className="gap-1">
                            Ver Detalhes
                            <ArrowRight className="h-4 w-4" />
                        </Button>
                    </Link>
                </div>

                {/* Métricas Principais */}
                <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Precisão das Previsões */}
                    <Card className="border-2 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                        <CardContent className="p-3 sm:p-4">
                            <div className="flex items-center justify-between mb-2">
                                <Target className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                <Badge variant="secondary" className="text-xs">
                                    {summaryData.predictionAccuracy >= 80 ? 'Excelente' : 'Bom'}
                                </Badge>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-medium text-blue-700 dark:text-blue-300">
                                    Precisão das Previsões
                                </p>
                                <p className="text-xl sm:text-2xl font-bold text-blue-700 dark:text-blue-300">
                                    {summaryData.predictionAccuracy.toFixed(2)}%
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Economia Mensal */}
                    <Card className="border-2 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                        <CardContent className="p-3 sm:p-4">
                            <div className="flex items-center justify-between mb-2">
                                <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                                <Badge variant="secondary" className="text-xs">
                                    {savingsProgress >= 100 ? 'Meta Atingida' : 'Em Progresso'}
                                </Badge>
                            </div>
                            <div className="space-y-2">
                                <p className="text-xs font-medium text-green-700 dark:text-green-300">
                                    Economia Este Mês
                                </p>
                                <p className="text-lg sm:text-xl font-bold text-green-700 dark:text-green-300 font-mono">
                                    R$ {summaryData.monthlySavings.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </p>
                                <Progress
                                    value={Math.min(savingsProgress, 100)}
                                    className="h-2"
                                />
                                <p className="text-xs text-green-600 dark:text-green-400">
                                    {savingsProgress.toFixed(2)}% da meta (R$ {summaryData.savingsGoal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Controle de Categorias */}
                    <Card className="border-2 bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800">
                        <CardContent className="p-3 sm:p-4">
                            <div className="flex items-center justify-between mb-2">
                                <CheckCircle className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                <Badge variant="secondary" className="text-xs">
                                    {summaryData.categoriesControlled === summaryData.totalCategories ? 'Perfeito' : 'Bom'}
                                </Badge>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-medium text-purple-700 dark:text-purple-300">
                                    Categorias Controladas
                                </p>
                                <p className="text-xl sm:text-2xl font-bold text-purple-700 dark:text-purple-300">
                                    {summaryData.categoriesControlled}/{summaryData.totalCategories}
                                </p>
                                <p className="text-xs text-purple-600 dark:text-purple-400">
                                    {((summaryData.categoriesControlled / summaryData.totalCategories) * 100).toFixed(2)}% sob controle
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Tendência Mensal */}
                    <Card className={`border-2 ${summaryData.monthlyTrend === 'up'
                            ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                            : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                        }`}>
                        <CardContent className="p-3 sm:p-4">
                            <div className="flex items-center justify-between mb-2">
                                {summaryData.monthlyTrend === 'up' ? (
                                    <TrendingUp className="h-5 w-5 text-red-600 dark:text-red-400" />
                                ) : (
                                    <TrendingDown className="h-5 w-5 text-green-600 dark:text-green-400" />
                                )}
                                <Badge variant="secondary" className="text-xs">
                                    {summaryData.monthlyTrend === 'up' ? 'Atenção' : 'Ótimo'}
                                </Badge>
                            </div>
                            <div className="space-y-1">
                                <p className={`text-xs font-medium ${summaryData.monthlyTrend === 'up'
                                        ? 'text-red-700 dark:text-red-300'
                                        : 'text-green-700 dark:text-green-300'
                                    }`}>
                                    Tendência Mensal
                                </p>
                                <p className={`text-xl sm:text-2xl font-bold ${summaryData.monthlyTrend === 'up'
                                        ? 'text-red-700 dark:text-red-300'
                                        : 'text-green-700 dark:text-green-300'
                                    }`}>
                                    {summaryData.monthlyTrend === 'up' ? '+' : '-'}{summaryData.trendPercentage.toFixed(2)}%
                                </p>
                                <p className={`text-xs ${summaryData.monthlyTrend === 'up'
                                        ? 'text-red-600 dark:text-red-400'
                                        : 'text-green-600 dark:text-green-400'
                                    }`}>
                                    vs mês anterior
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Mini Gráficos */}
                <div className="grid gap-4 lg:grid-cols-2">
                    {/* Tendência de Gastos */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base sm:text-lg">Tendência de Gastos (6 meses)</CardTitle>
                            <CardDescription className="text-sm">
                                Evolução dos gastos mensais
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[120px] sm:h-[150px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={monthlyData}>
                                        <XAxis
                                            dataKey="month"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fontSize: 12 }}
                                        />
                                        <YAxis hide />
                                        <Bar
                                            dataKey="value"
                                            fill="#3b82f6"
                                            radius={[2, 2, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Distribuição por Categoria */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base sm:text-lg">Distribuição por Categoria</CardTitle>
                            <CardDescription className="text-sm">
                                Gastos do mês atual
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-4">
                                <div className="h-[120px] w-[120px] sm:h-[150px] sm:w-[150px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={categoryData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={30}
                                                outerRadius={60}
                                                paddingAngle={2}
                                                dataKey="value"
                                            >
                                                {categoryData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="flex-1 space-y-2">
                                    {categoryData.slice(0, 3).map((category, index) => (
                                        <div key={index} className="flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="w-3 h-3 rounded-full"
                                                    style={{ backgroundColor: category.color }}
                                                />
                                                <span className="font-medium">{category.name}</span>
                                            </div>
                                            <span className="font-mono text-xs">
                                                R$ {category.value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                    ))}
                                    <div className="pt-1 border-t">
                                        <Link href="/analytics" className="text-xs text-primary hover:underline">
                                            Ver todas as categorias →
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Insights Rápidos */}
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-primary" />
                            Insights Rápidos
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {summaryData.predictionAccuracy > 0 && (
                                <div className="p-3 rounded-lg border bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                                    <p className="text-sm font-medium text-green-700 dark:text-green-300 mb-1">
                                        ✅ Controle {summaryData.predictionAccuracy >= 80 ? 'Excelente' : summaryData.predictionAccuracy >= 60 ? 'Bom' : 'Regular'}
                                    </p>
                                    <p className="text-xs text-green-600 dark:text-green-400">
                                        Suas previsões estão {summaryData.predictionAccuracy.toFixed(2)}% precisas
                                    </p>
                                </div>
                            )}

                            <div className="p-3 rounded-lg border bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                                <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">
                                    💰 Meta de Economia
                                </p>
                                <p className="text-xs text-blue-600 dark:text-blue-400">
                                    {savingsProgress >= 100 ? 'Meta atingida!' : summaryData.monthlySavings > 0 ? `Faltam R$ ${(summaryData.savingsGoal - summaryData.monthlySavings).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'Defina uma meta de economia'}
                                </p>
                            </div>

                            {categoryData.length > 0 && (
                                <div className="p-3 rounded-lg border bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800">
                                    <p className="text-sm font-medium text-orange-700 dark:text-orange-300 mb-1">
                                        📊 Maior Gasto
                                    </p>
                                    <p className="text-xs text-orange-600 dark:text-orange-400">
                                        {categoryData[0].name}: R$ {categoryData[0].value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
