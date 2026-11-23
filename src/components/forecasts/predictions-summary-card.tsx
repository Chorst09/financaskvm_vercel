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
import { cn } from '@/lib/utils';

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
        <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-5 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.36)] space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 shadow-md">
                        <BarChart3 className="h-5 w-5 stroke-[2.5]" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="font-headline text-lg sm:text-xl font-black text-white tracking-tight">
                                Resumo & Previsões Mensais
                            </h3>
                            {summary.status === 'positive' ? (
                                <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                    <CheckCircle className="h-3.5 w-3.5" /> No Verde
                                </span>
                            ) : (
                                <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                    <AlertTriangle className="h-3.5 w-3.5" /> Atenção
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-slate-400">
                            Acompanhe gastos formais, parcelamentos e estimativas para o mês.
                        </p>
                    </div>
                </div>

                {/* Controles de Navegação Mensal */}
                <div className="flex items-center gap-1.5 bg-slate-950/70 rounded-2xl p-1 border border-white/10">
                    <Button variant="ghost" size="sm" onClick={goToPreviousMonth} className="h-8 w-8 p-0 rounded-xl text-slate-300 hover:text-white hover:bg-white/10">
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <div className="text-center min-w-[120px]">
                        <span className="font-bold text-xs capitalize text-white">
                            {format(selectedMonth, 'MMMM yyyy', { locale: ptBR })}
                        </span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={goToNextMonth} className="h-8 w-8 p-0 rounded-xl text-slate-300 hover:text-white hover:bg-white/10">
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="space-y-6">
                {/* Cards de Resumo Principal em Glassmorphism V2 */}
                <div className="grid gap-3.5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Receitas Previstas */}
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 backdrop-blur-md shadow-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                            <TrendingUp className="h-4 w-4 text-emerald-400" />
                            <span className="text-xs font-bold text-slate-300">Receitas Previstas</span>
                        </div>
                        <div className="text-xl font-black text-emerald-300 drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                            R$ {formalForecasts.totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                    </div>

                    {/* Gastos Formais */}
                    <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/25 backdrop-blur-md shadow-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                            <DollarSign className="h-4 w-4 text-blue-400" />
                            <span className="text-xs font-bold text-slate-300">Gastos Formais</span>
                        </div>
                        <div className="text-xl font-black text-blue-300 drop-shadow-[0_0_10px_rgba(59,130,246,0.3)]">
                            R$ {formalForecasts.totalExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                    </div>

                    {/* Gastos com Cartões */}
                    <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/25 backdrop-blur-md shadow-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                            <CreditCard className="h-4 w-4 text-purple-400" />
                            <span className="text-xs font-bold text-slate-300">Gastos com Cartões</span>
                        </div>
                        <div className="text-xl font-black text-purple-300 drop-shadow-[0_0_10px_rgba(168,85,247,0.3)]">
                            R$ {formalForecasts.cardExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-[10px] text-purple-300/70 mt-1">
                            (incluído nos gastos formais)
                        </div>
                    </div>

                    {/* Previsões Personalizadas */}
                    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 backdrop-blur-md shadow-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                            <BarChart3 className="h-4 w-4 text-amber-400" />
                            <span className="text-xs font-bold text-slate-300">Previsões Livres</span>
                        </div>
                        <div className="text-xl font-black text-amber-300 drop-shadow-[0_0_10px_rgba(245,158,11,0.3)]">
                            R$ {customPredictions.totalCustom.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                    </div>
                </div>

                {/* Seção de Gastos Detalhados */}
                <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between">
                        <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                            <TrendingDown className="h-4 w-4 text-rose-400" />
                            Estimativas de Gastos Variáveis
                        </h4>
                        {isEditing ? (
                            <div className="flex gap-2">
                                <Button 
                                    size="sm" 
                                    className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs"
                                    onClick={handleSave}
                                >
                                    Salvar
                                </Button>
                                <Button 
                                    variant="outline"
                                    size="sm" 
                                    className="rounded-xl border-white/10 bg-slate-950/60 text-slate-300 hover:text-white text-xs"
                                    onClick={handleCancel}
                                >
                                    Cancelar
                                </Button>
                            </div>
                        ) : (
                            <Button 
                                variant="outline" 
                                size="sm" 
                                className="rounded-xl border-white/10 bg-slate-950/60 text-slate-300 hover:text-white text-xs font-semibold gap-1.5"
                                onClick={() => setIsEditing(true)}
                            >
                                <Edit className="h-3.5 w-3.5 text-cyan-400" />
                                Editar Estimativas
                            </Button>
                        )}
                    </div>

                    {/* Gastos Semanais e Final de Semana */}
                    <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
                        <div className="flex items-center justify-between p-3.5 bg-[#07131D]/80 border border-white/5 rounded-2xl">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400">
                                    <Calendar className="h-4 w-4" />
                                </div>
                                <span className="text-xs font-bold text-slate-200">Gastos Semanais</span>
                            </div>
                            {isEditing ? (
                                <input
                                    type="number"
                                    step="0.01"
                                    value={editValues.weeklyExpenses}
                                    onChange={(e) => handleInputChange('weeklyExpenses', e.target.value)}
                                    className="w-28 px-2.5 py-1 text-right font-mono text-xs rounded-xl border border-white/20 bg-slate-950 text-white focus:outline-none focus:border-cyan-400"
                                />
                            ) : (
                                <span className="font-mono text-xs font-extrabold text-white">
                                    R$ {editValues.weeklyExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                            )}
                        </div>

                        <div className="flex items-center justify-between p-3.5 bg-[#07131D]/80 border border-white/5 rounded-2xl">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
                                    <Coffee className="h-4 w-4" />
                                </div>
                                <span className="text-xs font-bold text-slate-200">Final de Semana</span>
                            </div>
                            {isEditing ? (
                                <input
                                    type="number"
                                    step="0.01"
                                    value={editValues.weekendExpenses}
                                    onChange={(e) => handleInputChange('weekendExpenses', e.target.value)}
                                    className="w-28 px-2.5 py-1 text-right font-mono text-xs rounded-xl border border-white/20 bg-slate-950 text-white focus:outline-none focus:border-cyan-400"
                                />
                            ) : (
                                <span className="font-mono text-xs font-extrabold text-purple-300">
                                    R$ {editValues.weekendExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Alimentação e Combustível */}
                    <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
                        <div className="flex items-center justify-between p-3.5 bg-[#07131D]/80 border border-white/5 rounded-2xl">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                                    <UtensilsCrossed className="h-4 w-4" />
                                </div>
                                <span className="text-xs font-bold text-slate-200">Alimentação Livre</span>
                            </div>
                            {isEditing ? (
                                <input
                                    type="number"
                                    step="0.01"
                                    value={editValues.foodExpenses}
                                    onChange={(e) => handleInputChange('foodExpenses', e.target.value)}
                                    className="w-28 px-2.5 py-1 text-right font-mono text-xs rounded-xl border border-white/20 bg-slate-950 text-white focus:outline-none focus:border-cyan-400"
                                />
                            ) : (
                                <span className="font-mono text-xs font-extrabold text-emerald-300">
                                    R$ {editValues.foodExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                            )}
                        </div>

                        <div className="flex items-center justify-between p-3.5 bg-[#07131D]/80 border border-white/5 rounded-2xl">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                                    <Fuel className="h-4 w-4" />
                                </div>
                                <span className="text-xs font-bold text-slate-200">Combustível / Mobilidade</span>
                            </div>
                            {isEditing ? (
                                <input
                                    type="number"
                                    step="0.01"
                                    value={editValues.fuelExpenses}
                                    onChange={(e) => handleInputChange('fuelExpenses', e.target.value)}
                                    className="w-28 px-2.5 py-1 text-right font-mono text-xs rounded-xl border border-white/20 bg-slate-950 text-white focus:outline-none focus:border-cyan-400"
                                />
                            ) : (
                                <span className="font-mono text-xs font-extrabold text-amber-300">
                                    R$ {editValues.fuelExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Banner de Balanço Final Previsto */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2 border-t border-white/5">
                    <div className="p-4 rounded-2xl border border-white/10 bg-[#07131D]/90 flex items-center justify-between">
                        <div>
                            <span className="text-xs font-semibold text-slate-400 block">Total Geral Previsto</span>
                            <span className="text-[11px] text-slate-500">Gastos formais + estimativas livres</span>
                        </div>
                        <span className="text-lg font-black text-rose-400">
                            R$ {summary.totalPredictedExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                    </div>

                    <div className={cn(
                        "p-4 rounded-2xl border flex items-center justify-between",
                        summary.status === 'positive'
                            ? "border-emerald-500/30 bg-emerald-950/30 text-emerald-300"
                            : "border-rose-500/30 bg-rose-950/30 text-rose-300"
                    )}>
                        <div className="flex items-center gap-2.5">
                            <PiggyBank className="h-5 w-5" />
                            <div>
                                <span className="text-xs font-extrabold block">
                                    Resultado Previsto: {summary.status === 'positive' ? 'Superávit' : 'Déficit'}
                                </span>
                                <span className="text-[11px] opacity-80">
                                    {summary.status === 'positive' ? 'Saldo livre estimado para poupar' : 'Atenção aos limites do mês'}
                                </span>
                            </div>
                        </div>
                        <span className="text-lg font-black">
                            {summary.status === 'positive' ? '+ ' : '- '}R$ {Math.abs(summary.balance).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
