"use client";

import * as React from 'react';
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useCategories } from '@/hooks/useCategories';
import { useFinancialPlanBudgetsDB } from '@/hooks/useFinancialPlanBudgetsDB';
import { useFinancialPlansDB } from '@/hooks/useFinancialPlansDB';
import { useTransactions } from '@/hooks/useTransactions';
import { BudgetForm } from '@/components/financial-planning/budget-form';
import { PlanForm } from '@/components/financial-planning/plan-form';
import { PlanActions } from '@/components/financial-planning/plan-actions';
import { FamilyFinancialPlanningCard } from '@/components/financial-planning/family-financial-planning-card';
import * as apiClient from '@/lib/api-client';
import { endOfMonth, format, startOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calculator, Edit, FileText, PlusCircle, Trash2, TrendingUp } from 'lucide-react';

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
  // Bases legadas importadas podem vir como 'paid'.
  return status === 'completed' || status === 'paid';
}

function parseMoneyInput(value: string) {
  const compact = value.replace(/\s/g, '');
  const normalized = compact.includes(',')
    ? compact.replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '')
    : compact.replace(/[^\d.-]/g, '');
  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : 0;
}

function addMonthsToMonth(month: string, offset: number) {
  const [year, monthIndex] = month.split('-').map(Number);
  const date = new Date(year, monthIndex - 1 + offset, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function splitAmount(total: number, installments: number) {
  const cents = Math.round(total * 100);
  const base = Math.floor(cents / installments);
  const remainder = cents - base * installments;

  return Array.from({ length: installments }, (_, index) => {
    const extraCent = index < remainder ? 1 : 0;
    return (base + extraCent) / 100;
  });
}

const objectiveExamples = [
  {
    label: 'Tratamento dentário',
    name: 'Tratamento dentário',
    notes: 'Consulta, exames, procedimento e manutenção do tratamento.',
  },
  {
    label: 'Curso',
    name: 'Curso ou especialização',
    notes: 'Matrícula, mensalidades e materiais de estudo.',
  },
  {
    label: 'Viagem',
    name: 'Viagem planejada',
    notes: 'Passagens, hospedagem, passeios e reserva para imprevistos.',
  },
];

export default function FinancialPlanningPage() {
  const { toast } = useToast();

  const {
    plans,
    loading: plansLoading,
    error: plansError,
    addPlan,
    createPlan,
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
  const [allPlanBudgets, setAllPlanBudgets] = React.useState<apiClient.FinancialPlanBudget[]>([]);
  const [allPlanBudgetsLoading, setAllPlanBudgetsLoading] = React.useState(false);
  const [allPlanBudgetsError, setAllPlanBudgetsError] = React.useState<string | null>(null);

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
      toast({ variant: 'destructive', title: 'Erro!', description: 'Não foi possível excluir o planejamento.' });
      return;
    }
    if (selectedPlanId === id) {
      setAllPlanBudgets([]);
    }
    toast({ title: 'Planejamento excluído', description: 'O planejamento foi removido.' });
  };

  const fetchAllPlanBudgets = React.useCallback(async (planId: string | null) => {
    if (!planId) {
      setAllPlanBudgets([]);
      setAllPlanBudgetsError(null);
      return;
    }

    setAllPlanBudgetsLoading(true);
    setAllPlanBudgetsError(null);

    try {
      const response = await apiClient.getFinancialPlanBudgets(planId);
      if (response.error) {
        setAllPlanBudgets([]);
        setAllPlanBudgetsError(response.error);
        return;
      }

      setAllPlanBudgets(response.data || []);
    } catch (error) {
      console.error('Erro ao buscar cronograma do planejamento:', error);
      setAllPlanBudgets([]);
      setAllPlanBudgetsError('Erro ao carregar cronograma do planejamento');
    } finally {
      setAllPlanBudgetsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchAllPlanBudgets(selectedPlanId);
  }, [fetchAllPlanBudgets, selectedPlanId]);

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

    return { income, expense, balance: income - expense };
  }, [transactions]);

  const plannedTotals = React.useMemo(() => {
    let income = 0;
    let expense = 0;

    for (const b of budgets) {
      const t = b.category?.type;
      if (t === 'income') income += b.plannedAmount;
      if (t === 'expense') expense += b.plannedAmount;
    }

    return { income, expense, balance: income - expense };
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

  const expenseCategories = React.useMemo(
    () => categories.filter(category => category.type === 'expense'),
    [categories]
  );

  const defaultExpenseCategoryId = expenseCategories[0]?.id || '';
  const [objectiveName, setObjectiveName] = React.useState('Tratamento dentário');
  const [objectiveStartMonth, setObjectiveStartMonth] = React.useState(selectedMonth);
  const [objectiveTotalAmount, setObjectiveTotalAmount] = React.useState('');
  const [objectiveUpfrontAmount, setObjectiveUpfrontAmount] = React.useState('');
  const [objectiveInstallments, setObjectiveInstallments] = React.useState(6);
  const [objectiveCategoryId, setObjectiveCategoryId] = React.useState('');
  const [objectiveNotes, setObjectiveNotes] = React.useState(
    'Consulta, exames, procedimento e manutenção do tratamento.'
  );
  const [objectiveSubmitting, setObjectiveSubmitting] = React.useState(false);

  React.useEffect(() => {
    setObjectiveStartMonth(selectedMonth);
  }, [selectedMonth]);

  React.useEffect(() => {
    if (!objectiveCategoryId && defaultExpenseCategoryId) {
      setObjectiveCategoryId(defaultExpenseCategoryId);
    }
  }, [defaultExpenseCategoryId, objectiveCategoryId]);

  const objectivePreview = React.useMemo(() => {
    const total = parseMoneyInput(objectiveTotalAmount);
    const upfront = Math.min(parseMoneyInput(objectiveUpfrontAmount), total);
    const installments = Math.max(1, Math.floor(objectiveInstallments || 1));
    const financed = Math.max(total - upfront, 0);
    const installmentAmounts = financed > 0 ? splitAmount(financed, installments) : [];
    const rows: Array<{ month: string; label: string; amount: number }> = [];

    if (upfront > 0) {
      rows.push({ month: objectiveStartMonth, label: 'Entrada', amount: upfront });
    }

    installmentAmounts.forEach((amount, index) => {
      rows.push({
        month: addMonthsToMonth(objectiveStartMonth, upfront > 0 ? index + 1 : index),
        label: `Parcela ${index + 1}/${installmentAmounts.length}`,
        amount,
      });
    });

    return {
      total,
      upfront,
      financed,
      installments,
      rows,
      endMonth: rows.at(-1)?.month || objectiveStartMonth,
    };
  }, [objectiveInstallments, objectiveStartMonth, objectiveTotalAmount, objectiveUpfrontAmount]);

  const handleCreateObjectivePlan = async () => {
    if (!objectiveName.trim()) {
      toast({ variant: 'destructive', title: 'Informe o objetivo', description: 'Ex: Tratamento dentário.' });
      return;
    }

    if (!objectiveCategoryId) {
      toast({ variant: 'destructive', title: 'Informe a categoria', description: 'Escolha uma categoria de despesa.' });
      return;
    }

    if (objectivePreview.total <= 0) {
      toast({ variant: 'destructive', title: 'Informe o valor total', description: 'O valor total deve ser maior que zero.' });
      return;
    }

    if (objectivePreview.rows.length === 0) {
      toast({ variant: 'destructive', title: 'Revise o parcelamento', description: 'Não há valores para gravar no orçamento.' });
      return;
    }

    setObjectiveSubmitting(true);
    try {
      const plan = await createPlan({
        name: objectiveName.trim(),
        startMonth: objectiveStartMonth,
        endMonth: objectivePreview.endMonth,
        status: 'active',
      });

      if (!plan) {
        toast({ variant: 'destructive', title: 'Erro!', description: 'Não foi possível criar o planejamento.' });
        return;
      }

      for (const row of objectivePreview.rows) {
        const response = await apiClient.upsertFinancialPlanBudget(plan.id, {
          month: row.month,
          categoryId: objectiveCategoryId,
          plannedAmount: row.amount,
          notes: `${objectiveName.trim()} - ${row.label}${objectiveNotes.trim() ? ` | ${objectiveNotes.trim()}` : ''}`,
        });

        if (response.error) {
          throw new Error(response.error);
        }
      }

      setSelectedPlanId(plan.id);
      setSelectedMonth(objectiveStartMonth);
      await fetchAllPlanBudgets(plan.id);
      toast({
        title: 'Planejamento criado',
        description: `${objectiveName.trim()} foi distribuído em ${objectivePreview.rows.length} mês(es).`,
      });
    } catch (error) {
      console.error('Failed to create objective plan', error);
      toast({
        variant: 'destructive',
        title: 'Erro!',
        description: 'Não foi possível criar os orçamentos do objetivo.',
      });
    } finally {
      setObjectiveSubmitting(false);
    }
  };

  const isAnyLoading = plansLoading || txLoading || categoriesLoading || budgetsLoading;
  const selectedPlanTotal = React.useMemo(
    () => allPlanBudgets.reduce((sum, item) => sum + Number(item.plannedAmount || 0), 0),
    [allPlanBudgets]
  );

  return (
    <div className="w-full p-3 sm:p-4 md:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-sky-100 to-blue-100 dark:from-sky-900/20 dark:to-blue-900/20">
            <TrendingUp className="h-6 w-6 text-sky-700 dark:text-sky-300" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-sky-700 dark:text-sky-300">Planejamento Financeiro</h1>
            <p className="text-muted-foreground text-sm sm:text-base">
              Planeje despesas e receitas futuras por mês e categoria (ex: "Troca de carro"), e compare com o realizado.
            </p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-3 lg:items-end lg:justify-between">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <div className="w-full sm:w-auto sm:min-w-[240px]">
              <label className="text-sm font-medium">Planejamento</label>
              <Select
                value={selectedPlanId || ''}
                onValueChange={(v) => setSelectedPlanId(v)}
                disabled={plansLoading || plans.length === 0}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={plansLoading ? 'Carregando...' : 'Selecione um planejamento'} />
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

            <div className="w-full sm:w-auto sm:min-w-[170px]">
              <label className="text-sm font-medium">Mês</label>
              <Input
                className="mt-1"
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />
            </div>

            <Button onClick={handleOpenNewPlan} className="gap-2 w-full sm:w-auto">
              <PlusCircle className="h-4 w-4" />
              Novo Planejamento
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            {selectedPlan && (
              <>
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
                      <AlertDialogTitle>Excluir planejamento?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Esta ação remove o planejamento e seus orçamentos mensais. As transações não são alteradas.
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
              </>
            )}
          </div>
        </div>
      </div>

      <Card>
        <CardHeader className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
              <Calculator className="h-5 w-5 text-emerald-700 dark:text-emerald-300" />
            </div>
            <div className="min-w-0">
              <CardTitle>Planejar objetivo específico</CardTitle>
              <CardDescription>
                Transforme um gasto futuro em orçamento mensal, com entrada e parcelas já lançadas no planejamento.
              </CardDescription>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {objectiveExamples.map(example => (
              <Button
                key={example.label}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setObjectiveName(example.name);
                  setObjectiveNotes(example.notes);
                }}
              >
                {example.label}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Objetivo</label>
              <Input
                value={objectiveName}
                onChange={(event) => setObjectiveName(event.target.value)}
                placeholder="Ex: Tratamento dentário"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Início</label>
              <Input
                type="month"
                value={objectiveStartMonth}
                onChange={(event) => setObjectiveStartMonth(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Valor total</label>
              <Input
                inputMode="decimal"
                value={objectiveTotalAmount}
                onChange={(event) => setObjectiveTotalAmount(event.target.value)}
                placeholder="Ex: 4.500,00"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Entrada</label>
              <Input
                inputMode="decimal"
                value={objectiveUpfrontAmount}
                onChange={(event) => setObjectiveUpfrontAmount(event.target.value)}
                placeholder="Ex: 500,00"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Parcelas</label>
              <Input
                type="number"
                min={1}
                max={60}
                value={objectiveInstallments}
                onChange={(event) => setObjectiveInstallments(Number(event.target.value))}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium">Categoria de despesa</label>
              <Select
                value={objectiveCategoryId}
                onValueChange={setObjectiveCategoryId}
                disabled={categoriesLoading || expenseCategories.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder={categoriesLoading ? 'Carregando...' : 'Selecione uma categoria'} />
                </SelectTrigger>
                <SelectContent>
                  {expenseCategories.map(category => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Detalhes</label>
            <Textarea
              value={objectiveNotes}
              onChange={(event) => setObjectiveNotes(event.target.value)}
              placeholder="Ex: orçamento do dentista, manutenção e retornos inclusos"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">Total</div>
              <div className="font-semibold">{formatBRL(objectivePreview.total)}</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">A parcelar</div>
              <div className="font-semibold">{formatBRL(objectivePreview.financed)}</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">Período</div>
              <div className="font-semibold">
                {monthToLabel(objectiveStartMonth)} até {monthToLabel(objectivePreview.endMonth)}
              </div>
            </div>
          </div>

          {objectivePreview.rows.length > 0 ? (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mês</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {objectivePreview.rows.map((row) => (
                    <TableRow key={`${row.month}-${row.label}`}>
                      <TableCell>{monthToLabel(row.month)}</TableCell>
                      <TableCell>{row.label}</TableCell>
                      <TableCell className="text-right font-medium">{formatBRL(row.amount)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : null}

          <Button
            onClick={handleCreateObjectivePlan}
            disabled={objectiveSubmitting || categoriesLoading || expenseCategories.length === 0}
            className="w-full sm:w-auto gap-2"
          >
            <PlusCircle className="h-4 w-4" />
            {objectiveSubmitting ? 'Criando...' : 'Criar planejamento com parcelas'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Planejamentos salvos</CardTitle>
          <CardDescription>
            Tudo que for criado nesta página aparece aqui. Selecione um item para ver o cronograma completo e o orçamento do mês.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {plansLoading ? (
            <div className="text-sm text-muted-foreground">Carregando planejamentos...</div>
          ) : plans.length === 0 ? (
            <div className="text-sm text-muted-foreground">
              Nenhum planejamento salvo ainda.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {plans.map(plan => {
                const selected = plan.id === selectedPlanId;
                return (
                  <div
                    key={plan.id}
                    className={`rounded-md border p-4 space-y-3 ${selected ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-900/20' : ''}`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-semibold leading-tight">{plan.name}</div>
                        <Badge variant={plan.status === 'active' ? 'secondary' : 'outline'}>
                          {plan.status === 'active' ? 'Ativo' : plan.status}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {monthToLabel(plan.startMonth)} até {plan.endMonth ? monthToLabel(plan.endMonth) : 'sem mês final'}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={selected ? 'default' : 'outline'}
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          setSelectedMonth(plan.startMonth);
                        }}
                      >
                        Ver na página
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="gap-2"
                        onClick={() => {
                          window.open(`/api/financial-plans/${plan.id}/pdf`, '_blank', 'noopener,noreferrer');
                        }}
                      >
                        <FileText className="h-4 w-4" />
                        Visualizar PDF
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingPlan(plan);
                          setPlanFormOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button type="button" size="sm" variant="destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Excluir planejamento?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta ação remove o planejamento <strong>{plan.name}</strong> e todos os valores salvos no cronograma.
                              As transações não são alteradas.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeletePlan(plan.id)}>
                              Excluir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>

                    {/* Ações do planejamento */}
                    <div className="pt-2 border-t">
                      <PlanActions planId={plan.id} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedPlan && (
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <CardTitle>Cronograma completo: {selectedPlan.name}</CardTitle>
                <CardDescription>
                  Parcelas e valores salvos em todos os meses deste planejamento.
                </CardDescription>
              </div>
              <div className="text-sm font-semibold">{formatBRL(selectedPlanTotal)}</div>
            </div>
          </CardHeader>
          <CardContent>
            {allPlanBudgetsLoading ? (
              <div className="text-sm text-muted-foreground">Carregando cronograma...</div>
            ) : allPlanBudgetsError ? (
              <div className="text-sm text-red-600">{allPlanBudgetsError}</div>
            ) : allPlanBudgets.length === 0 ? (
              <div className="text-sm text-muted-foreground">
                Este planejamento ainda não tem valores salvos. Use o assistente acima ou adicione um orçamento mensal.
              </div>
            ) : (
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Mês</TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead>Detalhes</TableHead>
                      <TableHead className="text-right">Valor salvo</TableHead>
                      <TableHead className="text-right">Ação</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allPlanBudgets.map(item => (
                      <TableRow key={item.id}>
                        <TableCell>{monthToLabel(item.month)}</TableCell>
                        <TableCell>{item.category?.name || item.categoryId}</TableCell>
                        <TableCell className="max-w-[420px] text-sm text-muted-foreground">
                          {item.notes || 'Sem detalhes'}
                        </TableCell>
                        <TableCell className="text-right font-medium">{formatBRL(item.plannedAmount)}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedMonth(item.month)}
                          >
                            Ver mês
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <FamilyFinancialPlanningCard />

      {/* Errors */}
      {(plansError || budgetsError) && (
        <Card className="border-l-4 border-l-red-500">
          <CardHeader>
            <CardTitle>Problemas ao carregar dados</CardTitle>
            <CardDescription>{plansError || budgetsError}</CardDescription>
          </CardHeader>
        </Card>
      )}

      {/* Empty state */}
      {!plansLoading && plans.length === 0 && (
        <Card className="border-l-4 border-l-sky-500">
          <CardHeader>
            <CardTitle className="font-headline">Nenhum planejamento criado</CardTitle>
            <CardDescription>
              Crie um planejamento (ex: "Troca de carro") e organize seus valores por mês e categoria.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleOpenNewPlan} className="gap-2">
              <PlusCircle className="h-4 w-4" />
              Criar primeiro planejamento
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Summary */}
      {selectedPlan && (
        <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Receitas Planejadas</CardTitle>
              <CardDescription className="text-xs">{monthToLabel(selectedMonth)}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                {formatBRL(plannedTotals.income)}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Despesas Planejadas</CardTitle>
              <CardDescription className="text-xs">{monthToLabel(selectedMonth)}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-2xl font-bold text-red-700 dark:text-red-300">
                {formatBRL(plannedTotals.expense)}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-emerald-500 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Saldo Planejado</CardTitle>
              <CardDescription className="text-xs">Receitas - Despesas</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                {formatBRL(plannedTotals.balance)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Planejado: {formatBRL(plannedTotals.income)} / {formatBRL(plannedTotals.expense)}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Saldo Real</CardTitle>
              <CardDescription className="text-xs">Concluídas no mês</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">{formatBRL(actualTotals.balance)}</div>
              <div className="text-xs text-muted-foreground mt-1">
                Real: {formatBRL(actualTotals.income)} / {formatBRL(actualTotals.expense)}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Budget */}
      {selectedPlan && (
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
                      category?.type === 'income' ? actual?.income || 0 : actual?.expense || 0;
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
                                        return;
                                      }
                                      await fetchAllPlanBudgets(selectedPlanId);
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
      )}

      {/* Dialogs */}
      <Dialog open={isPlanFormOpen} onOpenChange={setPlanFormOpen}>
        <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-headline">
              {editingPlan ? 'Editar Planejamento' : 'Novo Planejamento'}
            </DialogTitle>
            <DialogDescription>
              Crie um planejamento para organizar despesas futuras (ex: troca de carro, viagem, tratamento).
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
              if (ok) {
                await fetchAllPlanBudgets(selectedPlanId);
              }
              return ok;
            }}
          />
        </DialogContent>
      </Dialog>

      {isAnyLoading ? (
        <div className="text-xs text-muted-foreground">Carregando dados...</div>
      ) : null}
    </div>
  );
}
