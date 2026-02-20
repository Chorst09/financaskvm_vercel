"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    AlertTriangle,
    CheckCircle,
    TrendingUp,
    TrendingDown,
    Target,
    DollarSign,
    Calendar,
    X,
    Bell,
    Settings
} from 'lucide-react';
import { useTransactions } from '@/hooks/useTransactions';
import { useForecasts } from '@/hooks/useForecasts';
import { startOfMonth, endOfMonth, subMonths, parseISO, isWithinInterval } from 'date-fns';
import { isCompletedLikeStatus } from '@/lib/transaction-helpers';

interface SmartAlert {
    id: string;
    type: 'warning' | 'success' | 'info' | 'error';
    category: 'budget' | 'savings' | 'prediction' | 'trend' | 'goal';
    title: string;
    message: string;
    action?: string;
    actionHref?: string;
    priority: 'high' | 'medium' | 'low';
    createdAt: Date;
    dismissed?: boolean;
}

interface SmartAlertsProps {
    className?: string;
    maxAlerts?: number;
}

export function SmartAlerts({ className, maxAlerts = 5 }: SmartAlertsProps) {
    const [alerts, setAlerts] = React.useState<SmartAlert[]>([]);
    const [showDismissed, setShowDismissed] = React.useState(false);

    const currentMonth = new Date();
    const lastMonth = React.useMemo(() => subMonths(currentMonth, 1), [currentMonth]);
    
    // SEMPRE calcular as datas primeiro, independente do estado
    const currentMonthStart = React.useMemo(() => startOfMonth(currentMonth).toISOString(), [currentMonth]);
    const currentMonthEnd = React.useMemo(() => endOfMonth(currentMonth).toISOString(), [currentMonth]);
    const lastMonthStart = React.useMemo(() => startOfMonth(lastMonth).toISOString(), [lastMonth]);
    const lastMonthEnd = React.useMemo(() => endOfMonth(lastMonth).toISOString(), [lastMonth]);
    
    const { transactions: currentTransactions, loading: currentLoading } = useTransactions(currentMonthStart, currentMonthEnd);
    const { transactions: lastTransactions, loading: lastLoading } = useTransactions(lastMonthStart, lastMonthEnd);
    const { forecastItems } = useForecasts();

    console.log('🔔 [SmartAlerts] Transações atuais:', currentTransactions.length, 'Anteriores:', lastTransactions.length, 'Previsões:', forecastItems.length);

    // Gerar alertas baseados em dados reais
    React.useEffect(() => {
        if (currentLoading || lastLoading) return;

        const generateRealAlerts = (): SmartAlert[] => {
            const now = new Date();
            const generatedAlerts: SmartAlert[] = [];

            // Calcular gastos por categoria do mês atual
            const currentCategoryTotals: Record<string, number> = {};
            currentTransactions
                .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status) && t.category?.name)
                .forEach(t => {
                    const categoryName = t.category!.name;
                    currentCategoryTotals[categoryName] = (currentCategoryTotals[categoryName] || 0) + Math.abs(t.amount);
                });

            // Calcular gastos por categoria do mês anterior
            const lastCategoryTotals: Record<string, number> = {};
            lastTransactions
                .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status) && t.category?.name)
                .forEach(t => {
                    const categoryName = t.category!.name;
                    lastCategoryTotals[categoryName] = (lastCategoryTotals[categoryName] || 0) + Math.abs(t.amount);
                });

            // Alertas de aumento significativo por categoria
            Object.entries(currentCategoryTotals).forEach(([category, currentValue]) => {
                const lastValue = lastCategoryTotals[category] || 0;
                if (lastValue > 0) {
                    const increase = ((currentValue - lastValue) / lastValue) * 100;
                    if (increase > 20) {
                        generatedAlerts.push({
                            id: `increase-${category}`,
                            type: 'warning',
                            category: 'trend',
                            title: `Aumento nos Gastos com ${category}`,
                            message: `Seus gastos com ${category} aumentaram ${increase.toFixed(1)}% este mês. Considere revisar este orçamento.`,
                            action: 'Ver Análise',
                            actionHref: '/analytics?tab=trends',
                            priority: increase > 50 ? 'high' : 'medium',
                            createdAt: new Date(now.getTime() - Math.random() * 4 * 60 * 60 * 1000),
                        });
                    } else if (increase < -15) {
                        generatedAlerts.push({
                            id: `decrease-${category}`,
                            type: 'success',
                            category: 'trend',
                            title: `Redução nos Gastos com ${category}`,
                            message: `Excelente! Você reduziu os gastos com ${category} em ${Math.abs(increase).toFixed(1)}% este mês.`,
                            priority: 'low',
                            createdAt: new Date(now.getTime() - Math.random() * 6 * 60 * 60 * 1000),
                        });
                    }
                }
            });

            // Calcular totais mensais
            const currentTotal = currentTransactions
                .filter(t => t.type === 'expense' && isCompletedLikeStatus(t.status))
                .reduce((sum, t) => sum + Math.abs(t.amount), 0);

            const currentIncome = currentTransactions
                .filter(t => t.type === 'income' && isCompletedLikeStatus(t.status))
                .reduce((sum, t) => sum + t.amount, 0);

            const savings = currentIncome - currentTotal;
            const savingsGoal = currentIncome > 0 ? currentIncome * 0.2 : 2000;

            // Alerta de meta de economia
            if (currentIncome > 0) {
                const savingsRate = (savings / currentIncome) * 100;
                if (savingsRate >= 20) {
                    generatedAlerts.push({
                        id: 'savings-goal-achieved',
                        type: 'success',
                        category: 'savings',
                        title: 'Meta de Economia Atingida',
                        message: `Parabéns! Você atingiu ${savingsRate.toFixed(1)}% de economia este mês.`,
                        action: 'Ver Detalhes',
                        actionHref: '/analytics?tab=reports',
                        priority: 'medium',
                        createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
                    });
                } else if (savingsRate < 5) {
                    generatedAlerts.push({
                        id: 'low-savings',
                        type: 'warning',
                        category: 'savings',
                        title: 'Economia Baixa Este Mês',
                        message: `Sua taxa de economia está em apenas ${savingsRate.toFixed(1)}%. Considere revisar seus gastos.`,
                        action: 'Ver Análise',
                        actionHref: '/analytics?tab=trends',
                        priority: 'high',
                        createdAt: new Date(now.getTime() - 1 * 60 * 60 * 1000),
                    });
                }
            }

            // Calcular precisão das previsões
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
            
            if (forecastedExpenses > 0 && currentTotal > 0) {
                const accuracy = Math.min(100, (Math.min(forecastedExpenses, currentTotal) / Math.max(forecastedExpenses, currentTotal)) * 100);
                
                if (accuracy >= 85) {
                    generatedAlerts.push({
                        id: 'prediction-accuracy-good',
                        type: 'success',
                        category: 'prediction',
                        title: 'Previsões Muito Precisas',
                        message: `Suas previsões estão ${accuracy.toFixed(1)}% precisas este mês. Excelente controle!`,
                        action: 'Ver Comparação',
                        actionHref: '/analytics?tab=comparison',
                        priority: 'low',
                        createdAt: new Date(now.getTime() - 3 * 60 * 60 * 1000),
                    });
                } else if (accuracy < 60) {
                    generatedAlerts.push({
                        id: 'prediction-accuracy-low',
                        type: 'info',
                        category: 'prediction',
                        title: 'Precisão das Previsões Baixa',
                        message: `Suas previsões estão ${accuracy.toFixed(1)}% precisas. Considere ajustar suas estimativas.`,
                        action: 'Revisar Previsões',
                        actionHref: '/forecasts',
                        priority: 'medium',
                        createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000),
                    });
                }
            }

            // Alerta de categoria com maior gasto
            const topCategory = Object.entries(currentCategoryTotals)
                .sort(([,a], [,b]) => b - a)[0];
            
            if (topCategory && topCategory[1] > currentTotal * 0.4) {
                generatedAlerts.push({
                    id: 'top-category-alert',
                    type: 'info',
                    category: 'budget',
                    title: 'Categoria com Maior Gasto',
                    message: `${topCategory[0]} representa ${((topCategory[1] / currentTotal) * 100).toFixed(1)}% dos seus gastos este mês.`,
                    action: 'Ver Detalhes',
                    actionHref: '/analytics?tab=reports',
                    priority: 'low',
                    createdAt: new Date(now.getTime() - 4 * 60 * 60 * 1000),
                });
            }

            return generatedAlerts.slice(0, maxAlerts);
        };

        setAlerts(generateRealAlerts());
    }, [currentTransactions, lastTransactions, forecastItems, currentLoading, lastLoading, maxAlerts]);

    if (currentLoading || lastLoading) {
        return (
            <Card className={className}>
                <CardContent className="p-6 text-center">
                    <div className="p-4 bg-muted rounded-full mb-4 animate-pulse mx-auto w-fit">
                        <Bell className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">Analisando dados...</h3>
                    <p className="text-muted-foreground text-sm">
                        Gerando alertas inteligentes baseados nas suas transações.
                    </p>
                </CardContent>
            </Card>
        );
    }

    const dismissAlert = (alertId: string) => {
        setAlerts(prev => prev.map(alert =>
            alert.id === alertId ? { ...alert, dismissed: true } : alert
        ));
    };

    const getAlertIcon = (type: SmartAlert['type']) => {
        switch (type) {
            case 'warning':
                return <AlertTriangle className="h-4 w-4" />;
            case 'success':
                return <CheckCircle className="h-4 w-4" />;
            case 'error':
                return <AlertTriangle className="h-4 w-4" />;
            default:
                return <Bell className="h-4 w-4" />;
        }
    };

    const getAlertColor = (type: SmartAlert['type']) => {
        switch (type) {
            case 'warning':
                return 'border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20';
            case 'success':
                return 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20';
            case 'error':
                return 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20';
            default:
                return 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20';
        }
    };

    const getCategoryIcon = (category: SmartAlert['category']) => {
        switch (category) {
            case 'budget':
                return <DollarSign className="h-3 w-3" />;
            case 'savings':
                return <Target className="h-3 w-3" />;
            case 'prediction':
                return <TrendingUp className="h-3 w-3" />;
            case 'trend':
                return <TrendingDown className="h-3 w-3" />;
            case 'goal':
                return <Target className="h-3 w-3" />;
            default:
                return <Bell className="h-3 w-3" />;
        }
    };

    const formatTimeAgo = (date: Date) => {
        const now = new Date();
        const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

        if (diffInHours < 1) return 'Agora mesmo';
        if (diffInHours === 1) return '1 hora atrás';
        if (diffInHours < 24) return `${diffInHours} horas atrás`;

        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays === 1) return '1 dia atrás';
        return `${diffInDays} dias atrás`;
    };

    const visibleAlerts = alerts
        .filter(alert => showDismissed || !alert.dismissed)
        .slice(0, maxAlerts);

    const activeAlertsCount = alerts.filter(alert => !alert.dismissed).length;

    if (visibleAlerts.length === 0) {
        return (
            <Card className={className}>
                <CardContent className="p-6 text-center">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                    <h3 className="font-semibold text-lg mb-2">Tudo em Ordem!</h3>
                    <p className="text-muted-foreground text-sm">
                        Não há alertas no momento. Suas finanças estão sob controle.
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className={className}>
            <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <CardTitle className="font-headline flex items-center gap-2 text-lg sm:text-xl">
                            <Bell className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                            Alertas Inteligentes
                            {activeAlertsCount > 0 && (
                                <Badge variant="destructive" className="text-xs">
                                    {activeAlertsCount}
                                </Badge>
                            )}
                        </CardTitle>
                        <CardDescription className="text-sm">
                            Notificações baseadas na análise dos seus dados financeiros
                        </CardDescription>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowDismissed(!showDismissed)}
                            className="text-xs"
                        >
                            {showDismissed ? 'Ocultar Dispensados' : 'Mostrar Todos'}
                        </Button>
                        <Button variant="ghost" size="sm" className="gap-1">
                            <Settings className="h-3 w-3" />
                            <span className="hidden xs:inline text-xs">Config</span>
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                {visibleAlerts.map((alert) => (
                    <Alert
                        key={alert.id}
                        className={`${getAlertColor(alert.type)} ${alert.dismissed ? 'opacity-60' : ''}`}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 flex-1">
                                <div className={`p-1 rounded-full ${alert.type === 'warning' ? 'text-orange-600 dark:text-orange-400' :
                                        alert.type === 'success' ? 'text-green-600 dark:text-green-400' :
                                            alert.type === 'error' ? 'text-red-600 dark:text-red-400' :
                                                'text-blue-600 dark:text-blue-400'
                                    }`}>
                                    {getAlertIcon(alert.type)}
                                </div>
                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h4 className="font-semibold text-sm">{alert.title}</h4>
                                        <Badge variant="outline" className="gap-1 text-xs">
                                            {getCategoryIcon(alert.category)}
                                            {alert.category}
                                        </Badge>
                                        {alert.priority === 'high' && (
                                            <Badge variant="destructive" className="text-xs">
                                                Urgente
                                            </Badge>
                                        )}
                                    </div>
                                    <AlertDescription className="text-xs">
                                        {alert.message}
                                    </AlertDescription>
                                    <div className="flex items-center justify-between pt-1">
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <Calendar className="h-3 w-3" />
                                            {formatTimeAgo(alert.createdAt)}
                                        </div>
                                        {alert.action && alert.actionHref && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-6 px-2 text-xs"
                                                asChild
                                            >
                                                <a href={alert.actionHref}>
                                                    {alert.action}
                                                </a>
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                            {!alert.dismissed && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => dismissAlert(alert.id)}
                                    className="h-6 w-6 p-0 hover:bg-background/80"
                                >
                                    <X className="h-3 w-3" />
                                </Button>
                            )}
                        </div>
                    </Alert>
                ))}

                {alerts.length > maxAlerts && (
                    <div className="text-center pt-2">
                        <Button variant="ghost" size="sm" className="text-xs text-muted-foreground">
                            Ver todos os {alerts.length} alertas
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
