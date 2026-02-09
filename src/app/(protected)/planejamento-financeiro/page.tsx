"use client";

import * as React from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { useCategories } from '@/hooks/useCategories';
import { useFinancialGoalContributionsAllDB } from '@/hooks/useFinancialGoalContributionsAllDB';
import { useFinancialGoalsDB } from '@/hooks/useFinancialGoalsDB';
import { useFinancialPlanBudgetsDB } from '@/hooks/useFinancialPlanBudgetsDB';
import { useFinancialPlansDB } from '@/hooks/useFinancialPlansDB';
import { useTransactions } from '@/hooks/useTransactions';
import { BudgetForm } from '@/components/financial-planning/budget-form';
import { PlanForm } from '@/components/financial-planning/plan-form';
import { ContributionForm } from '@/components/financial-goals/contribution-form';
import * as apiClient from '@/lib/api-client';
import { differenceInMonths, endOfMonth, format, startOfDay, startOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Edit, PiggyBank, PlusCircle, Target, Trash2, TrendingUp, Wallet } from 'lucide-react';

function formatBRL(amount: number) {
  return `R$ ${amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function monthToLabel(month: string) {
  // month: YYYY-MM
  const d = new Date(`${month}-01T00:00:00`);
  if (Number.isNaN(d.getTime())) return month;
  return format(d, 'MMMM yyyy', { locale: ptBR });
}

function isTransactionCompleted(status: apiClient.Transaction['status']) {
  return status === 'completed' || status === 'paid';
}

export default function FinancialPlanningPage() {
  const { toast } = useToast();

  const {
    plans,
    loading: plansLoading,
    error: plansError,
    addPlan,
    updatePlan,
    deletePlan,
  } = useFinancialPlansDB();

  const [selectedPlanId, setSelectedPlanId] = React.useState<string | null>(null);
  const selectedPlan = React.useMemo(
    () => plans.find(p => p.id === selectedPlanId) || null,
    [plans, selectedPlanId]
  );

  const [selectedMonth, setSelectedMonth] = React.useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  React.useEffect(() => {
    if (plans.length > 0 && !selectedPlanId) {
      setSelectedPlanId(plans[0].id);
    }
    if (plans.length === 0) {
      setSelectedPlanId(null);
    }
  }, [plans, selectedPlanId]);

  const monthDate = React.useMemo(() => new Date(`${selectedMonth}-01T00:00:00`), [selectedMonth]);
  const monthStart = React.useMemo(() => startOfMonth(monthDate), [monthDate]);
  const monthEnd = React.useMemo(() => endOfMonth(monthDate), [monthDate]);

  const { transactions, loading: txLoading } = useTransactions(
    monthStart.toISOString(),
    monthEnd.toISOString()
  );

  const { categories, loading: categoriesLoading } = useCategories();

  const {
    budgets,
    loading: budgetsLoading,
    error: budgetsError,
    upsertBudget,
    deleteBudget,
  } = useFinancialPlanBudgetsDB(selectedPlanId, selectedMonth);

  const {
    goals,
    loading: goalsLoading,
    error: goalsError,
    refetch: refetchGoals,
  } = useFinancialGoalsDB();

  const {
    contributions,
    loading: contributionsLoading,
    error: contributionsError,
    refetch: refetchContributions,
  } = useFinancialGoalContributionsAllDB();

  const [isPlanFormOpen, setPlanFormOpen] = React.useState(false);
  const [editingPlan, setEditingPlan] = React.useState<apiClient.FinancialPlan | null>(null);
  const [selectLatestPlanAfterCreate, setSelectLatestPlanAfterCreate] = React.useState(false);

  const handleOpenNewPlan = () => {
    setEditingPlan(null);
    setPlanFormOpen(true);
  };

  const handleOpenEditPlan = () => {
    if (!selectedPlan) return;
    setEditingPlan(selectedPlan);
    setPlanFormOpen(true);
  };

  React.useEffect(() => {
    if (selectLatestPlanAfterCreate && plans.length > 0) {
      setSelectedPlanId(plans[0].id);
      setSelectLatestPlanAfterCreate(false);
    }
  }, [selectLatestPlanAfterCreate, plans]);

  const handlePlanFormSuccess = () => {
    setPlanFormOpen(false);
    setEditingPlan(null);
  };

  const handleAddPlan = async (data: Parameters<typeof addPlan>[0]) => {
    setSelectLatestPlanAfterCreate(true);
    const ok = await addPlan(data);
    if (!ok) setSelectLatestPlanAfterCreate(false);
    return ok;
  };

  const handleDeletePlan = async (id: string) => {
    const ok = await deletePlan(id);
    if (!ok) {
      toast({ variant: 'destructive', title: 'Erro!', description: 'Não foi possível excluir o plano.' });
      return;
    }
    toast({ title: 'Plano excluído', description: 'O plano foi removido.' });
  };

  const [isBudgetFormOpen, setBudgetFormOpen] = React.useState(false);
  const [editingBudget, setEditingBudget] = React.useState<apiClient.FinancialPlanBudget | null>(null);

  const handleBudgetFormSuccess = () => {
    setBudgetFormOpen(false);
    setEditingBudget(null);
  };

  const openNewBudget = () => {
    setEditingBudget(null);
    setBudgetFormOpen(true);
  };

  const openEditBudget = (budget: apiClient.FinancialPlanBudget) => {
    setEditingBudget(budget);
    setBudgetFormOpen(true);
  };

  const actualTotals = React.useMemo(() => {
    let income = 0;
    let expense = 0;

    for (const t of transactions) {
      if (!isTransactionCompleted(t.status)) continue;
      if (t.type === 'income') income += t.amount;
      if (t.type === 'expense') expense += Math.abs(t.amount);
    }

    return { income, expense, savings: income - expense };
  }, [transactions]);

  const plannedTotals = React.useMemo(() => {
    let income = 0;
    let expense = 0;

    for (const b of budgets) {
      const t = b.category?.type;
      if (t === 'income') income += b.plannedAmount;
      if (t === 'expense') expense += b.plannedAmount;
    }

    return { income, expense, savings: income - expense };
  }, [budgets]);

  const actualByCategoryId = React.useMemo(() => {
    const map = new Map<string, { income: number; expense: number }>();
    for (const t of transactions) {
      if (!isTransactionCompleted(t.status)) continue;
      if (!t.categoryId) continue;
      const prev = map.get(t.categoryId) || { income: 0, expense: 0 };
      if (t.type === 'income') prev.income += t.amount;
      if (t.type === 'expense') prev.expense += Math.abs(t.amount);
      map.set(t.categoryId, prev);
    }
    return map;
  }, [transactions]);

  const contributionsByGoalId = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const c of contributions) {
      const d = new Date(c.date);
      if (Number.isNaN(d.getTime())) continue;
      if (d < monthStart || d > monthEnd) continue;
      const signed = c.type === 'withdrawal' ? -Math.abs(c.amount) : Math.abs(c.amount);
      map.set(c.goalId, (map.get(c.goalId) || 0) + signed);
    }
    return map;
  }, [contributions, monthStart, monthEnd]);

  const goalsAllocation = React.useMemo(() => {
    const budget = selectedPlan?.monthlySavingsTarget || 0;

    const rows = goals
      .filter(g => g.status === 'active')
      .map(g => {
        const current = g.currentAmount || 0;
        const target = g.targetAmount;
        const pending = Math.max(0, target - current);

        let remainingMonths = 0;
        let monthlyNeeded = 0;

        if (g.deadline && !Number.isNaN(new Date(g.deadline).getTime())) {
          const endDate = new Date(g.deadline);
          const today = startOfDay(new Date());

          let startDate = today;
          if (g.startDate && !Number.isNaN(new Date(g.startDate).getTime())) {
            const goalStart = new Date(g.startDate);
            startDate = goalStart > today ? goalStart : today;
          }

          remainingMonths = differenceInMonths(endDate, startDate) + 1;
          monthlyNeeded = remainingMonths > 0 ? pending / remainingMonths : 0;
        }

        const priority = g.priority ?? 3;
        const weightFactor = Math.max(1, 6 - priority);
        const weight = monthlyNeeded * weightFactor;
        const actualMonth = contributionsByGoalId.get(g.id) || 0;

        return {
          goal: g,
          pending,
          remainingMonths,
          monthlyNeeded,
          weight,
          actualMonth,
        };
      })
      .filter(r => r.pending > 0);

    rows.sort((a, b) => {
      const pa = a.goal.priority ?? 3;
      const pb = b.goal.priority ?? 3;
      if (pa !== pb) return pa - pb; // 1 = maior prioridade
      return b.monthlyNeeded - a.monthlyNeeded;
    });

    const totalNeeded = rows.reduce((sum, r) => sum + r.monthlyNeeded, 0);
    const totalWeight = rows.reduce((sum, r) => sum + r.weight, 0);

    const rowsWithSuggestion = rows.map(r => {
      let suggested = 0;
      if (budget <= 0 || r.monthlyNeeded <= 0) {
        suggested = 0;
      } else if (budget >= totalNeeded) {
        suggested = r.monthlyNeeded;
      } else if (totalWeight > 0) {
        suggested = budget * (r.weight / totalWeight);
      }

      return {
        ...r,
        suggested,
        delta: r.actualMonth - suggested,
      };
    });

    const totalSuggested = rowsWithSuggestion.reduce((sum, r) => sum + r.suggested, 0);

    return {
      budget,
      totalNeeded,
      totalSuggested,
      rows: rowsWithSuggestion,
    };
  }, [selectedPlan, goals, contributionsByGoalId]);

  const [isContributionFormOpen, setContributionFormOpen] = React.useState(false);
  const [contributionGoalId, setContributionGoalId] = React.useState<string | null>(null);

  const openContributionDialog = (goalId: string) => {
    setContributionGoalId(goalId);
    setContributionFormOpen(true);
  };

  const handleContributionSuccess = async () => {
    setContributionFormOpen(false);
    setContributionGoalId(null);
    await Promise.all([refetchGoals(), refetchContributions()]);
  };

  const addContributionFromPlanning = async (goalId: string, data: Parameters<typeof apiClient.createFinancialGoalContribution>[1]) => {
    const resp = await apiClient.createFinancialGoalContribution(goalId, data);
    if (resp.error) {
      toast({ variant: 'destructive', title: 'Erro!', description: resp.error });
      return false;
    }
    return true;
  };

  const isAnyLoading =
    plansLoading ||
    txLoading ||
    categoriesLoading ||
    budgetsLoading ||
    goalsLoading ||
    contributionsLoading;

  return (
    <div className="w-full p-3 sm:p-4 md:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-sky-100 to-blue-100 dark:from-sky-900/20 dark:to-blue-900/20">
            <TrendingUp className="h-6 w-6 text-sky-700 dark:text-sky-300" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-sky-700 dark:text-sky-300">
              Planejamento Financeiro
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base">
              Planeje seu mês com orçamento por categoria e acompanhe alocação sugerida para suas metas.
            </p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-3 lg:items-end lg:justify-between">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <div className="min-w-[260px]">
              <label className="text-sm font-medium">Plano</label>
              <Select
                value={selectedPlanId || ''}
                onValueChange={(v) => setSelectedPlanId(v)}
                disabled={plansLoading || plans.length === 0}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={plansLoading ? 'Carregando...' : 'Selecione um plano'} />
                </SelectTrigger>
                <SelectContent>
                  {plans.map(p => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} {p.status !== 'active' ? `(${p.status})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="min-w-[170px]">
              <label className="text-sm font-medium">Mês</label>
              <Input className="mt-1" type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} />
            </div>

            <Button onClick={handleOpenNewPlan} className="gap-2">
              <PlusCircle className="h-4 w-4" />
              Novo Plano
            </Button>
          </div>

          {selectedPlan && (
            <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
              <Button variant="outline" onClick={handleOpenEditPlan} className="gap-2">
                <Edit className="h-4 w-4" />
                Editar
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="gap-2">
                    <Trash2 className="h-4 w-4" />
                    Excluir
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Excluir plano?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta ação remove o plano e seus orçamentos. As transações e metas não são alteradas.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDeletePlan(selectedPlan.id)}>
                      Excluir
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
      </div>

      {/* Errors */}
      {(plansError || budgetsError || goalsError || contributionsError) && (
        <Card className="border-l-4 border-l-red-500">
          <CardHeader>
            <CardTitle>Problemas ao carregar dados</CardTitle>
            <CardDescription>
              {plansError || budgetsError || goalsError || contributionsError}
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {/* Empty state */}
      {!plansLoading && plans.length === 0 && (
        <Card className="border-l-4 border-l-sky-500">
          <CardHeader>
            <CardTitle className="font-headline">Nenhum plano criado</CardTitle>
            <CardDescription>
              Crie um plano (ex: "Plano 2026") para começar a organizar orçamento e acompanhar sua meta mensal de poupança.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleOpenNewPlan} className="gap-2">
              <PlusCircle className="h-4 w-4" />
              Criar primeiro plano
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Summary */}
      {selectedPlan && (
        <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-l-emerald-500 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <PiggyBank className="h-4 w-4" />
                Meta de Poupança (mês)
              </CardTitle>
              <CardDescription className="text-xs">{monthToLabel(selectedMonth)}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                {formatBRL(selectedPlan.monthlySavingsTarget || 0)}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Wallet className="h-4 w-4" />
                Economia Real (mês)
              </CardTitle>
              <CardDescription className="text-xs">Receitas - Despesas</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                {formatBRL(actualTotals.savings)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {formatBRL(actualTotals.income)} / {formatBRL(actualTotals.expense)}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Orçamento Planejado
              </CardTitle>
              <CardDescription className="text-xs">Baseado nos itens cadastrados</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                {formatBRL(plannedTotals.savings)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {formatBRL(plannedTotals.income)} / {formatBRL(plannedTotals.expense)}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-sky-500 bg-gradient-to-br from-sky-50 to-sky-100 dark:from-sky-900/20 dark:to-sky-800/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Target className="h-4 w-4" />
                Necessário p/ Metas (mês)
              </CardTitle>
              <CardDescription className="text-xs">Somatório do necessário</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-2xl font-bold text-sky-700 dark:text-sky-300">
                {formatBRL(goalsAllocation.totalNeeded)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Orçado: {formatBRL(goalsAllocation.budget)}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main */}
      {selectedPlan && (
        <Tabs defaultValue="budget" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="budget">Orçamento</TabsTrigger>
            <TabsTrigger value="goals">Metas (Alocação)</TabsTrigger>
          </TabsList>

          <TabsContent value="budget" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <CardTitle>Orçamento do Mês</CardTitle>
                  <CardDescription>
                    Cadastre valores planejados por categoria e compare com o realizado em {monthToLabel(selectedMonth)}.
                  </CardDescription>
                </div>
                <Button onClick={openNewBudget} className="gap-2" disabled={categoriesLoading}>
                  <PlusCircle className="h-4 w-4" />
                  Adicionar Orçamento
                </Button>
              </CardHeader>
              <CardContent>
                {budgets.length === 0 ? (
                  <div className="text-sm text-muted-foreground">
                    Nenhum item de orçamento para este mês. Clique em "Adicionar Orçamento" para começar.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Categoria</TableHead>
                        <TableHead className="text-right">Planejado</TableHead>
                        <TableHead className="text-right">Realizado</TableHead>
                        <TableHead className="text-right">Diferença</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {budgets.map(b => {
                        const category = b.category;
                        const actual = actualByCategoryId.get(b.categoryId);
                        const realized =
                          category?.type === 'income'
                            ? actual?.income || 0
                            : actual?.expense || 0;
                        const diff = realized - b.plannedAmount;

                        const diffColor =
                          category?.type === 'expense'
                            ? diff > 0
                              ? 'text-red-600'
                              : diff < 0
                              ? 'text-green-600'
                              : 'text-muted-foreground'
                            : diff > 0
                            ? 'text-green-600'
                            : diff < 0
                            ? 'text-red-600'
                            : 'text-muted-foreground';

                        return (
                          <TableRow key={b.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{category?.name || b.categoryId}</span>
                                {category?.type && (
                                  <Badge variant={category.type === 'expense' ? 'destructive' : 'secondary'}>
                                    {category.type === 'expense' ? 'Despesa' : 'Receita'}
                                  </Badge>
                                )}
                              </div>
                              {b.notes ? (
                                <div className="text-xs text-muted-foreground mt-1">{b.notes}</div>
                              ) : null}
                            </TableCell>
                            <TableCell className="text-right">{formatBRL(b.plannedAmount)}</TableCell>
                            <TableCell className="text-right">{formatBRL(realized)}</TableCell>
                            <TableCell className={`text-right font-medium ${diffColor}`}>
                              {diff >= 0 ? '+' : ''}
                              {formatBRL(diff)}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button variant="outline" size="sm" onClick={() => openEditBudget(b)}>
                                  <Edit className="h-4 w-4" />
                                </Button>

                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="destructive" size="sm">
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Excluir item?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        O item de orçamento será removido apenas deste mês.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={async () => {
                                          const ok = await deleteBudget(b.id);
                                          if (!ok) {
                                            toast({
                                              variant: 'destructive',
                                              title: 'Erro!',
                                              description: 'Não foi possível excluir o item.',
                                            });
                                          }
                                        }}
                                      >
                                        Excluir
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="goals" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <CardTitle>Alocação Sugerida para Metas</CardTitle>
                  <CardDescription>
                    Sugestão baseada em prioridade e urgência (prazo). Para alterar metas, use o módulo de Metas Financeiras.
                  </CardDescription>
                </div>
                <Link href="/financial-goals">
                  <Button variant="secondary" className="gap-2">
                    <Target className="h-4 w-4" />
                    Abrir Metas
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {goalsAllocation.rows.length === 0 ? (
                  <div className="text-sm text-muted-foreground">
                    Nenhuma meta ativa com saldo pendente. Crie metas em <Link className="underline" href="/financial-goals">Metas Financeiras</Link>.
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between mb-4">
                      <div className="text-sm text-muted-foreground">
                        Necessário (soma): <span className="font-semibold">{formatBRL(goalsAllocation.totalNeeded)}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Orçado no plano: <span className="font-semibold">{formatBRL(goalsAllocation.budget)}</span>
                      </div>
                    </div>

                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Meta</TableHead>
                          <TableHead className="text-right">Pendente</TableHead>
                          <TableHead className="text-right">Necessário/mês</TableHead>
                          <TableHead className="text-right">Sugerido/mês</TableHead>
                          <TableHead className="text-right">Real no mês</TableHead>
                          <TableHead className="text-right">Delta</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {goalsAllocation.rows.map(r => {
                          const g = r.goal;
                          const deltaColor =
                            r.delta > 0.01 ? 'text-green-600' : r.delta < -0.01 ? 'text-red-600' : 'text-muted-foreground';
                          return (
                            <TableRow key={g.id}>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{g.name}</span>
                                  <Badge variant="outline">P{g.priority ?? 3}</Badge>
                                  {g.deadline ? (
                                    <Badge variant="secondary">
                                      até {format(new Date(g.deadline), 'dd/MM/yyyy', { locale: ptBR })}
                                    </Badge>
                                  ) : null}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  {r.remainingMonths > 0 ? `${r.remainingMonths} mês(es) restante(s)` : 'Prazo inválido'}
                                </div>
                              </TableCell>
                              <TableCell className="text-right">{formatBRL(r.pending)}</TableCell>
                              <TableCell className="text-right">{formatBRL(r.monthlyNeeded)}</TableCell>
                              <TableCell className="text-right">{formatBRL(r.suggested)}</TableCell>
                              <TableCell className="text-right">{formatBRL(r.actualMonth)}</TableCell>
                              <TableCell className={`text-right font-medium ${deltaColor}`}>
                                {r.delta >= 0 ? '+' : ''}
                                {formatBRL(r.delta)}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button variant="outline" size="sm" onClick={() => openContributionDialog(g.id)} className="gap-2">
                                  <Wallet className="h-4 w-4" />
                                  Registrar
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Dialogs */}
      <Dialog open={isPlanFormOpen} onOpenChange={setPlanFormOpen}>
        <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-headline">
              {editingPlan ? 'Editar Plano' : 'Novo Plano'}
            </DialogTitle>
            <DialogDescription>
              Configure o período e a meta mensal de poupança do seu planejamento.
            </DialogDescription>
          </DialogHeader>
          <PlanForm
            initialData={editingPlan}
            onSubmitSuccess={handlePlanFormSuccess}
            onAddPlan={handleAddPlan}
            onUpdatePlan={updatePlan}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isBudgetFormOpen} onOpenChange={setBudgetFormOpen}>
        <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-headline">
              {editingBudget ? 'Editar Orçamento' : 'Adicionar Orçamento'}
            </DialogTitle>
            <DialogDescription>
              Defina o valor planejado para uma categoria em {monthToLabel(selectedMonth)}.
            </DialogDescription>
          </DialogHeader>
          <BudgetForm
            month={selectedMonth}
            categories={categories}
            initialData={editingBudget}
            onSubmitSuccess={handleBudgetFormSuccess}
            onUpsert={async (data) => {
              const ok = await upsertBudget(data);
              return ok;
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isContributionFormOpen} onOpenChange={setContributionFormOpen}>
        <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-headline">Registrar Contribuição/Retirada</DialogTitle>
            <DialogDescription>Registre o movimento e atualize o saldo da meta.</DialogDescription>
          </DialogHeader>
          <ContributionForm
            goalId={contributionGoalId || ''}
            onSubmitSuccess={handleContributionSuccess}
            onAddContribution={(data) => addContributionFromPlanning(contributionGoalId || '', data)}
          />
        </DialogContent>
      </Dialog>

      {isAnyLoading ? (
        <div className="text-xs text-muted-foreground">
          Carregando dados...
        </div>
      ) : null}
    </div>
  );
}
