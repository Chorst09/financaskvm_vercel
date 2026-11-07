"use client";

import { Bar3DShape, Pie3DShape } from "@/components/ui/chart-shapes-3d";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
} from 'recharts';
import {
    Calendar,
    TrendingUp,
    TrendingDown,
    DollarSign,
    Target,
    Download,
    FileText,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, parseISO, isWithinInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useTransactions } from '@/hooks/useTransactions';
import { isCompletedLikeStatus } from '@/lib/transaction-helpers';

interface CategoryData {
    name: string;
    value: number;
    color: string;
    percentage: number;
}

interface MonthlyData {
    month: string;
    income: number;
    expenses: number;
    savings: number;
    categories: CategoryData[];
}

interface MonthlyReportProps {
    data?: MonthlyData[];
    currentMonth?: Date;
}

export function MonthlyReport({
    data = [],
    currentMonth = new Date()
}: MonthlyReportProps) {
    const [selectedMonth, setSelectedMonth] = React.useState(currentMonth);
    const [viewType, setViewType] = React.useState<'monthly' | 'yearly'>('monthly');

    // SEMPRE chamar useTransactions primeiro, independente do estado
    const rangeStart = React.useMemo(() => startOfMonth(subMonths(selectedMonth, 11)).toISOString(), [selectedMonth]);
    const rangeEnd = React.useMemo(() => endOfMonth(selectedMonth).toISOString(), [selectedMonth]);
    const { transactions, loading } = useTransactions(rangeStart, rangeEnd);

    console.log('📊 [MonthlyReport] Mês:', format(selectedMonth, 'yyyy-MM'), 'Transações:', transactions.length, 'Loading:', loading);

    // Gerar dados reais do mês - SEMPRE executar, nunca condicional
    const currentData = React.useMemo(() => {
        if (data.length > 0) {
            const selectedMonthKey = format(selectedMonth, 'yyyy-MM');
            return data.find(d => d.month === selectedMonthKey) || data[0];
        }

        const monthStart = startOfMonth(selectedMonth);
        const monthEnd = endOfMonth(selectedMonth);
        const monthTransactions = transactions.filter(t => {
            try {
                const transactionDate = parseISO(t.date);
                return isWithinInterval(transactionDate, { start: monthStart, end: monthEnd });
            } catch {
                return false;
            }
        });

        // Calcular receitas e despesas
        const income = monthTransactions
            .filter(t => t.type === 'income' && isCompletedLikeStatus(t.status))
            .reduce((sum, t) => sum + t.amount, 0);

        const expenses = monthTransactions
            .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status))
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);

        const savings = income - expenses;

        // Agrupar por categoria
        const categoryTotals: Record<string, number> = {};
        monthTransactions
            .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status) && t.category?.name)
            .forEach(t => {
                const categoryName = t.category!.name;
                categoryTotals[categoryName] = (categoryTotals[categoryName] || 0) + Math.abs(t.amount);
            });

        const colors = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899'];
        const categories: CategoryData[] = Object.entries(categoryTotals)
            .map(([name, value], index) => ({
                name,
                value,
                color: colors[index % colors.length],
                percentage: expenses > 0 ? (value / expenses) * 100 : 0
            }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5);

        return {
            month: format(selectedMonth, 'yyyy-MM'),
            income,
            expenses,
            savings,
            categories
        };
    }, [transactions, selectedMonth, data]);

    // Navegação de mês - SEMPRE definir, nunca condicional
    const goToPreviousMonth = React.useCallback(() => {
        setSelectedMonth(prev => subMonths(prev, 1));
    }, []);

    const goToNextMonth = React.useCallback(() => {
        setSelectedMonth(prev => addMonths(prev, 1));
    }, []);

    const goToCurrentMonth = React.useCallback(() => {
        setSelectedMonth(new Date());
    }, []);

    // Cálculos - SEMPRE executar
    const savingsRate = React.useMemo(() => {
        return currentData.income > 0 ? (currentData.savings / currentData.income) * 100 : 0;
    }, [currentData.income, currentData.savings]);

    const expenseRate = React.useMemo(() => {
        return currentData.income > 0 ? (currentData.expenses / currentData.income) * 100 : 0;
    }, [currentData.income, currentData.expenses]);

    // Dados para gráfico anual - SEMPRE calcular
    const yearlyData = React.useMemo(() => {
        const monthsData = [];
        for (let i = 11; i >= 0; i--) {
            const month = subMonths(selectedMonth, i);
            const monthName = format(month, 'MMM', { locale: ptBR });

            const monthStart = startOfMonth(month);
            const monthEnd = endOfMonth(month);
            const monthTransactions = transactions.filter(t => {
                try {
                    const transactionDate = parseISO(t.date);
                    return isWithinInterval(transactionDate, { start: monthStart, end: monthEnd });
                } catch {
                    return false;
                }
            });

            const receitas = monthTransactions
                .filter(t => t.type === 'income' && isCompletedLikeStatus(t.status))
                .reduce((sum, t) => sum + t.amount, 0);

            const gastos = monthTransactions
                .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status))
                .reduce((sum, t) => sum + Math.abs(t.amount), 0);

            monthsData.push({
                month: monthName,
                receitas,
                gastos,
                economia: receitas - gastos
            });
        }
        return monthsData;
    }, [selectedMonth, transactions]);

    const exportReport = React.useCallback(() => {
        console.log('Exportando relatório...');
    }, []);

    // Tooltip customizado - SEMPRE definir
    const CustomPieTooltip = React.useCallback(({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
                    <p className="font-semibold text-sm mb-1">{data.name}</p>
                    <div className="space-y-1 text-xs">
                        <div className="flex justify-between gap-4">
                            <span>Valor:</span>
                            <span className="font-mono">R$ {data.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                            <span>Percentual:</span>
                            <span className="font-semibold">{data.percentage.toFixed(1)}%</span>
                        </div>
                    </div>
                </div>
            );
        }
        return null;
    }, []);

    // RENDERIZAÇÃO CONDICIONAL APENAS NO FINAL
    if (loading) {
        return (
            <Card className="w-full">
                <CardHeader className="pb-4">
                    <CardTitle className="font-headline flex items-center gap-2 text-lg sm:text-xl">
                        <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                        Relatórios Financeiros
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="p-4 bg-muted rounded-full mb-4 animate-pulse">
                            <FileText className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <p className="text-lg font-semibold mb-2">Carregando relatório...</p>
                        <p className="text-sm text-muted-foreground max-w-md">
                            Processando dados do mês selecionado.
                        </p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-full">
            <CardHeader className="pb-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <CardTitle className="font-headline flex items-center gap-2 text-lg sm:text-xl">
                            <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                            Relatórios Financeiros
                        </CardTitle>
                        <CardDescription className="text-sm">
                            Análise detalhada dos seus gastos e receitas
                        </CardDescription>
                    </div>
                    <Button size="sm" variant="outline" onClick={exportReport} className="gap-1 text-xs sm:text-sm">
                        <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                        <span className="hidden xs:inline">Exportar</span>
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                <Tabs value={viewType} onValueChange={(value) => setViewType(value as 'monthly' | 'yearly')}>
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="monthly">Mensal</TabsTrigger>
                        <TabsTrigger value="yearly">Anual</TabsTrigger>
                    </TabsList>

                    <TabsContent value="monthly" className="space-y-6">
                        {/* Navegação do Mês */}
                        <div className="flex items-center justify-between">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={goToPreviousMonth}
                                className="h-8 w-8 p-0"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>

                            <div className="text-center">
                                <h3 className="text-lg font-semibold">
                                    {format(selectedMonth, 'MMMM yyyy', { locale: ptBR })}
                                </h3>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={goToCurrentMonth}
                                    className="text-xs text-muted-foreground hover:text-foreground"
                                >
                                    Ir para mês atual
                                </Button>
                            </div>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={goToNextMonth}
                                className="h-8 w-8 p-0"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>

                        {/* Resumo Financeiro */}
                        <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="p-3 sm:p-4 rounded-lg border bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                                <div className="flex items-center gap-2 mb-1">
                                    <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                                    <span className="text-sm font-semibold text-green-700 dark:text-green-300">Receitas</span>
                                </div>
                                <p className="text-lg sm:text-xl font-bold text-green-700 dark:text-green-300 font-mono">
                                    R$ {currentData.income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </p>
                            </div>

                            <div className="p-3 sm:p-4 rounded-lg border bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
                                <div className="flex items-center gap-2 mb-1">
                                    <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
                                    <span className="text-sm font-semibold text-red-700 dark:text-red-300">Gastos</span>
                                </div>
                                <p className="text-lg sm:text-xl font-bold text-red-700 dark:text-red-300 font-mono">
                                    R$ {currentData.expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </p>
                                <p className="text-xs text-red-600 dark:text-red-400">
                                    {expenseRate.toFixed(1)}% da receita
                                </p>
                            </div>

                            <div className="p-3 sm:p-4 rounded-lg border bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                                <div className="flex items-center gap-2 mb-1">
                                    <DollarSign className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                    <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">Economia</span>
                                </div>
                                <p className="text-lg sm:text-xl font-bold text-blue-700 dark:text-blue-300 font-mono">
                                    R$ {currentData.savings.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </p>
                                <p className="text-xs text-blue-600 dark:text-blue-400">
                                    {savingsRate.toFixed(1)}% da receita
                                </p>
                            </div>

                            <div className="p-3 sm:p-4 rounded-lg border bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800">
                                <div className="flex items-center gap-2 mb-1">
                                    <Target className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                    <span className="text-sm font-semibold text-purple-700 dark:text-purple-300">Meta</span>
                                </div>
                                <p className="text-lg sm:text-xl font-bold text-purple-700 dark:text-purple-300">
                                    {savingsRate >= 20 ? '✅' : savingsRate >= 10 ? '⚠️' : '❌'}
                                </p>
                                <p className="text-xs text-purple-600 dark:text-purple-400">
                                    {savingsRate >= 20 ? 'Excelente!' : savingsRate >= 10 ? 'Bom' : 'Melhorar'}
                                </p>
                            </div>
                        </div>

                        {/* Gráfico de Categorias */}
                        <div className="grid gap-6 lg:grid-cols-2">
                            <div className="space-y-4">
                                <h4 className="font-semibold">Gastos por Categoria</h4>
                                <div className="h-[250px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie activeIndex={0} activeShape={<Pie3DShape />} inactiveShape={<Pie3DShape />} isAnimationActive={false}
                                                data={currentData.categories}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={2}
                                                dataKey="value"
                                            >
                                                {currentData.categories.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<CustomPieTooltip />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="font-semibold">Detalhamento</h4>
                                <div className="space-y-3">
                                    {currentData.categories.map((category, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className="w-4 h-4 rounded-full"
                                                    style={{ backgroundColor: category.color }}
                                                />
                                                <span className="font-medium text-sm">{category.name}</span>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-mono text-sm font-semibold">
                                                    R$ {category.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {category.percentage.toFixed(1)}%
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="yearly" className="space-y-6">
                        <div className="space-y-4">
                            <h4 className="font-semibold">Visão Anual - {format(selectedMonth, 'yyyy')}</h4>

                            <div className="h-[300px] sm:h-[400px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={yearlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                                        <XAxis
                                            dataKey="month"
                                            className="text-xs"
                                            tick={{ fontSize: 12 }}
                                        />
                                        <YAxis
                                            className="text-xs"
                                            tick={{ fontSize: 12 }}
                                            tickFormatter={(value) => `R$ ${(value / 1000).toFixed(1)}k`}
                                        />
                                        <Tooltip
                                            formatter={(value: number) => [
                                                `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                                                ''
                                            ]}
                                        />
                                        <Legend />
                                        <Bar shape={<Bar3DShape />} isAnimationActive={false} activeBar={<Bar3DShape />} dataKey="receitas" fill="#10b981" name="Receitas" radius={[2, 2, 0, 0]} />
                                        <Bar shape={<Bar3DShape />} isAnimationActive={false} activeBar={<Bar3DShape />} dataKey="gastos" fill="#ef4444" name="Gastos" radius={[2, 2, 0, 0]} />
                                        <Bar shape={<Bar3DShape />} isAnimationActive={false} activeBar={<Bar3DShape />} dataKey="economia" fill="#3b82f6" name="Economia" radius={[2, 2, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Resumo Anual */}
                        <div className="grid gap-3 sm:gap-4 sm:grid-cols-3">
                            <div className="p-4 rounded-lg border bg-muted">
                                <h5 className="font-semibold mb-2">Total de Receitas</h5>
                                <p className="text-2xl font-bold font-mono text-green-600 dark:text-green-400">
                                    R$ {yearlyData.reduce((sum, item) => sum + item.receitas, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </p>
                            </div>

                            <div className="p-4 rounded-lg border bg-muted">
                                <h5 className="font-semibold mb-2">Total de Gastos</h5>
                                <p className="text-2xl font-bold font-mono text-red-600 dark:text-red-400">
                                    R$ {yearlyData.reduce((sum, item) => sum + item.gastos, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </p>
                            </div>

                            <div className="p-4 rounded-lg border bg-muted">
                                <h5 className="font-semibold mb-2">Total Economizado</h5>
                                <p className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">
                                    R$ {yearlyData.reduce((sum, item) => sum + item.economia, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </p>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
}
