"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
    TrendingUp,
    TrendingDown,
    DollarSign,
    CreditCard,
    Calendar,
    Coffee,
    UtensilsCrossed,
    Fuel,
    BarChart3,
    ChevronLeft,
    ChevronRight,
    AlertTriangle,
    CheckCircle,
    PiggyBank,
    Edit,
    Wallet
} from 'lucide-react';
import { useForecasts } from '@/hooks/useForecasts';
import { getCategoryByName } from '@/components/transactions/categories';
import { format, startOfMonth, endOfMonth, parseISO, isWithinInterval, addMonths, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface PredictionData {
    weeklyExpenses: number;
    weekendExpenses: number;
    foodExpenses: number;
    fuelExpenses: number;
}

export function PredictionsSummaryCard() {
    const { forecastItems } = useForecasts();

    // Estado para o mês selecionado (padrão: mês atual)
    const [selectedMonth, setSelectedMonth] = React.useState(startOfMonth(new Date()));

    // Carregar previsões do localStorage
    const [predictions, setPredictions] = React.useState<PredictionData>({
        weeklyExpenses: 0,
        weekendExpenses: 0,
        foodExpenses: 0,
        fuelExpenses: 0,
    });

    const [isEditing, setIsEditing] = React.useState(false);
    const [editValues, setEditValues] = React.useState<PredictionData>({
        weeklyExpenses: 0,
        weekendExpenses: 0,
        foodExpenses: 0,
        fuelExpenses: 0,
    });

    React.useEffect(() => {
        if (typeof window === 'undefined') return;
        
        const savedPredictions = localStorage.getItem('financeiro-zen-predictions');
        if (savedPredictions) {
            try {
                const parsed = JSON.parse(savedPredictions);
                setPredictions(parsed);
                setEditValues(parsed);
            } catch (error) {
                console.error('Erro ao carregar previsões salvas:', error);
            }
        }
    }, []);

    const handleSave = () => {
        setPredictions(editValues);
        if (typeof window !== 'undefined') {
            localStorage.setItem('financeiro-zen-predictions', JSON.stringify(editValues));
        }
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditValues(predictions);
        setIsEditing(false);
    };

    const handleInputChange = (field: keyof PredictionData, value: string) => {
        const numValue = parseFloat(value) || 0;
        setEditValues(prev => ({
            ...prev,
            [field]: numValue
        }));
    };

    // Calcular totais das previsões formais (do sistema) - FILTRADO POR MÊS
    const formalForecasts = React.useMemo(() => {
        let totalIncome = 0;
        let totalExpenses = 0;
        let cardExpenses = 0;

        // Definir intervalo do mês selecionado
        const monthStart = startOfMonth(selectedMonth);
        const monthEnd = endOfMonth(selectedMonth);

        forecastItems.forEach(item => {
            try {
                // Verificar se o item está no mês selecionado
                const itemDate = parseISO(item.date);
                const isInSelectedMonth = isWithinInterval(itemDate, { start: monthStart, end: monthEnd });

                if (!isInSelectedMonth) return; // Pular itens fora do mês selecionado

                if (item.type === 'income') {
                    totalIncome += Math.abs(item.amount);
                } else {
                    totalExpenses += Math.abs(item.amount);
                    // Verificar se é gasto com cartão usando a configuração da categoria
                    const categoryConfig = getCategoryByName(item.category);
                    if (categoryConfig?.isCreditCard || item.creditCardId) {
                        cardExpenses += Math.abs(item.amount);
                    }
                }
            } catch (error) {
                console.error('Erro ao processar data do item de previsão:', error, item);
            }
        });

        return { totalIncome, totalExpenses, cardExpenses };
    }, [forecastItems, selectedMonth]);

    // Calcular totais das previsões personalizadas
    const customPredictions = React.useMemo(() => {
        const weeklyTotal = predictions.weeklyExpenses * 4;
        const weekendTotal = predictions.weekendExpenses * 4;
        const foodTotal = predictions.foodExpenses;
        const fuelTotal = predictions.fuelExpenses;
        const totalCustom = weeklyTotal + weekendTotal + foodTotal + fuelTotal;

        return {
            weeklyTotal,
            weekendTotal,
            foodTotal,
            fuelTotal,
            totalCustom
        };
    }, [predictions]);

    // Funções de navegação mensal
    const goToPreviousMonth = () => {
        setSelectedMonth(prev => startOfMonth(subMonths(prev, 1)));
    };

    const goToNextMonth = () => {
        setSelectedMonth(prev => startOfMonth(addMonths(prev, 1)));
    };

    const goToCurrentMonth = () => {
        setSelectedMonth(startOfMonth(new Date()));
    };

    // Calcular resumo geral
    const summary = React.useMemo(() => {
        // Total de despesas = Gastos Formais + Previsões Personalizadas
        // Nota: Gastos com Cartões já estão incluídos em Gastos Formais, não devem ser somados novamente
        const totalPredictedExpenses = formalForecasts.totalExpenses + customPredictions.totalCustom;
        
        // Saldo = Receitas - Total de Despesas
        const balance = formalForecasts.totalIncome - totalPredictedExpenses;
        
        const expenseRatio = formalForecasts.totalIncome > 0 ? (totalPredictedExpenses / formalForecasts.totalIncome) * 100 : 0;

        return {
            totalPredictedExpenses,
            balance,
            expenseRatio,
            status: balance >= 0 ? 'positive' : 'negative'
        };
    }, [formalForecasts, customPredictions]);

    const summaryItems = [
        {
            label: 'Receitas Previstas',
            value: formalForecasts.totalIncome,
            icon: TrendingUp,
            color: 'text-green-800 dark:text-green-200',
            bgColor: 'bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700',
            type: 'income'
        },
        {
            label: 'Gastos Formais',
            value: formalForecasts.totalExpenses,
            icon: DollarSign,
            color: 'text-blue-800 dark:text-blue-200',
            bgColor: 'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700',
            type: 'formal'
        },
        {
            label: 'Gastos com Cartões',
            value: formalForecasts.cardExpenses,
            icon: CreditCard,
            color: 'text-purple-800 dark:text-purple-200',
            bgColor: 'bg-purple-100 dark:bg-purple-900/30 border-purple-300 dark:border-purple-700',
            type: 'card'
        },
        {
            label: 'Previsões Personalizadas',
            value: customPredictions.totalCustom,
            icon: BarChart3,
            color: 'text-orange-800 dark:text-orange-200',
            bgColor: 'bg-orange-100 dark:bg-orange-900/30 border-orange-300 dark:border-orange-700',
            type: 'custom'
        }
    ];

    return (
        <Card className="w-full border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-full bg-blue-500">
                            <BarChart3 className="h-5 w-5 text-white" />
                        </div>
                        <CardTitle className="font-headline text-lg text-blue-800 dark:text-blue-200">
                            Resumo Mensal
                        </CardTitle>
                        {summary.status === 'positive' ? (
                            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                        ) : (
                            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                        )}
                    </div>

                    {/* Controles de Navegação Mensal */}
                    <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
                        <Button variant="ghost" size="sm" onClick={goToPreviousMonth} className="h-8 w-8 p-0">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <div className="text-center min-w-[120px]">
                            <div className="font-semibold text-sm capitalize">
                                {format(selectedMonth, 'MMM yyyy', { locale: ptBR })}
                            </div>
                        </div>
                        <Button variant="ghost" size="sm" onClick={goToNextMonth} className="h-8 w-8 p-0">
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-6">
                {/* Cards de Resumo Principal - Layout do Print */}
                <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                    {/* Receitas Previstas */}
                    <div className="p-4 rounded-lg bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-700">
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                            <span className="text-sm font-medium text-green-800 dark:text-green-200">Receitas Previstas</span>
                        </div>
                        <div className="text-xl font-bold text-green-800 dark:text-green-200">
                            R$ {formalForecasts.totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                    </div>

                    {/* Gastos Formais */}
                    <div className="p-4 rounded-lg bg-blue-100 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700">
                        <div className="flex items-center gap-2 mb-2">
                            <DollarSign className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            <span className="text-sm font-medium text-blue-800 dark:text-blue-200">Gastos Formais</span>
                        </div>
                        <div className="text-xl font-bold text-blue-800 dark:text-blue-200">
                            R$ {formalForecasts.totalExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                    </div>

                    {/* Gastos com Cartões */}
                    <div className="p-4 rounded-lg bg-purple-100 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700">
                        <div className="flex items-center gap-2 mb-2">
                            <CreditCard className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                            <span className="text-sm font-medium text-purple-800 dark:text-purple-200">Gastos com Cartões</span>
                        </div>
                        <div className="text-xl font-bold text-purple-800 dark:text-purple-200">
                            R$ {formalForecasts.cardExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                            (já incluído em Gastos Formais)
                        </div>
                    </div>

                    {/* Previsões Personalizadas */}
                    <div className="p-4 rounded-lg bg-orange-100 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-700">
                        <div className="flex items-center gap-2 mb-2">
                            <BarChart3 className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                            <span className="text-sm font-medium text-orange-800 dark:text-orange-200">Previsões Personalizadas</span>
                        </div>
                        <div className="text-xl font-bold text-orange-800 dark:text-orange-200">
                            R$ {customPredictions.totalCustom.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                    </div>
                </div>

                {/* Seção de Gastos Detalhados - Baseado no Print */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                            <TrendingDown className="h-5 w-5" />
                            Previsões de Gastos
                        </h3>
                        {isEditing ? (
                            <div className="flex gap-2">
                                <Button 
                                    size="sm" 
                                    className="gap-2"
                                    onClick={handleSave}
                                >
                                    <span>Salvar</span>
                                </Button>
                                <Button 
                                    variant="outline"
                                    size="sm" 
                                    className="gap-2"
                                    onClick={handleCancel}
                                >
                                    <span>Cancelar</span>
                                </Button>
                            </div>
                        ) : (
                            <Button 
                                variant="outline" 
                                size="sm" 
                                className="gap-2"
                                onClick={() => setIsEditing(true)}
                            >
                                <Edit className="h-4 w-4" />
                                Editar
                            </Button>
                        )}
                    </div>

                    {/* Gastos Semanais e Final de Semana */}
                    <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
                        <div className="flex items-center justify-between p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">Gastos Semanais</span>
                            </div>
                            {isEditing ? (
                                <input
                                    type="number"
                                    step="0.01"
                                    value={editValues.weeklyExpenses}
                                    onChange={(e) => handleInputChange('weeklyExpenses', e.target.value)}
                                    className="w-24 px-2 py-1 text-right font-mono text-sm rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200"
                                />
                            ) : (
                                <span className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-200">
                                    R$ {editValues.weeklyExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                            )}
                        </div>

                        <div className="flex items-center justify-between p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                            <div className="flex items-center gap-2">
                                <Coffee className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                <span className="text-sm font-medium text-purple-800 dark:text-purple-200">Final de Semana</span>
                            </div>
                            {isEditing ? (
                                <input
                                    type="number"
                                    step="0.01"
                                    value={editValues.weekendExpenses}
                                    onChange={(e) => handleInputChange('weekendExpenses', e.target.value)}
                                    className="w-24 px-2 py-1 text-right font-mono text-sm rounded border border-purple-300 dark:border-purple-600 bg-white dark:bg-purple-700 text-purple-800 dark:text-purple-200"
                                />
                            ) : (
                                <span className="font-mono text-sm font-semibold text-purple-800 dark:text-purple-200">
                                    R$ {editValues.weekendExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Alimentação e Combustível */}
                    <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
                        <div className="flex items-center justify-between p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                            <div className="flex items-center gap-2">
                                <UtensilsCrossed className="h-4 w-4 text-green-600 dark:text-green-400" />
                                <span className="text-sm font-medium text-green-800 dark:text-green-200">Alimentação</span>
                            </div>
                            {isEditing ? (
                                <input
                                    type="number"
                                    step="0.01"
                                    value={editValues.foodExpenses}
                                    onChange={(e) => handleInputChange('foodExpenses', e.target.value)}
                                    className="w-24 px-2 py-1 text-right font-mono text-sm rounded border border-green-300 dark:border-green-600 bg-white dark:bg-green-700 text-green-800 dark:text-green-200"
                                />
                            ) : (
                                <span className="font-mono text-sm font-semibold text-green-800 dark:text-green-200">
                                    R$ {editValues.foodExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                            )}
                        </div>

                        <div className="flex items-center justify-between p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                            <div className="flex items-center gap-2">
                                <Fuel className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                <span className="text-sm font-medium text-orange-800 dark:text-orange-200">Combustível</span>
                            </div>
                            {isEditing ? (
                                <input
                                    type="number"
                                    step="0.01"
                                    value={editValues.fuelExpenses}
                                    onChange={(e) => handleInputChange('fuelExpenses', e.target.value)}
                                    className="w-24 px-2 py-1 text-right font-mono text-sm rounded border border-orange-300 dark:border-orange-600 bg-white dark:bg-orange-700 text-orange-800 dark:text-orange-200"
                                />
                            ) : (
                                <span className="font-mono text-sm font-semibold text-orange-800 dark:text-orange-200">
                                    R$ {editValues.fuelExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Total Mensal */}
                    <div className="p-4 bg-slate-800 dark:bg-slate-700 rounded-lg border-l-4 border-l-red-500">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-2">
                                <Wallet className="h-5 w-5 text-white" />
                                <span className="text-lg font-semibold text-white">Subtotal das previsões personalizadas:</span>
                            </div>
                            <span className="text-xl font-bold text-red-400">
                                R$ {(editValues.weeklyExpenses * 4 + editValues.weekendExpenses * 4 + editValues.foodExpenses + editValues.fuelExpenses).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="p-4 rounded-lg border border-red-200 dark:border-red-800 border-l-4 border-l-red-500 bg-red-50 dark:bg-red-900/20">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2 text-red-800 dark:text-red-200">
                                <Wallet className="h-5 w-5 shrink-0" />
                                <span className="text-lg font-semibold">Total geral previsto para o mês</span>
                            </div>
                            <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                                Gastos formais + previsões personalizadas. Cartões já incluídos.
                            </p>
                        </div>
                        <span className="text-2xl font-bold tabular-nums text-red-800 dark:text-red-200 sm:shrink-0">
                            R$ {summary.totalPredictedExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                    </div>
                </div>
                <div className={`p-4 rounded-lg border-l-4 ${summary.status === 'positive' ? 'bg-green-100 dark:bg-green-900/30 border-l-green-500' : 'bg-red-100 dark:bg-red-900/30 border-l-red-500'}`}>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <PiggyBank className={`h-5 w-5 ${summary.status === 'positive' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} />
                            <span className={`text-lg font-semibold ${summary.status === 'positive' ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}`}>
                                Saldo: {summary.status === 'positive' ? 'Positivo' : 'Negativo'}
                            </span>
                        </div>
                        <span className={`text-xl font-bold ${summary.status === 'positive' ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}`}>
                            R$ {Math.abs(summary.balance).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
