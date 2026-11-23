"use client";

import * as React from 'react';
import { useFinancialGoalsDB } from '@/hooks/useFinancialGoalsDB';
import { useFinancialGoalContributionsDB } from '@/hooks/useFinancialGoalContributionsDB';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
} from "@/components/ui/alert-dialog";
import { Badge } from '@/components/ui/badge';
import type { FinancialGoalDB } from '@/hooks/useFinancialGoalsDB';
import { GoalForm } from '@/components/financial-goals/goal-form';
import { ContributionForm } from '@/components/financial-goals/contribution-form';
import { ChartPanel3D } from '@/components/ui/chart-panel-3d';
import { GoalProgressChart } from '@/components/financial-goals/goal-progress-chart';
import { PlusCircle, Edit, Trash2, TrendingUp, TrendingDown, Target, Sparkles, Calendar, ArrowRightLeft, CheckCircle2 } from 'lucide-react';
import { format, differenceInMonths, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';
import { cn } from '@/lib/utils';

export default function FinancialGoalsPage() {
  const { toast } = useToast();
  const [selectedGoalId, setSelectedGoalId] = React.useState<string | null>(null);

  const {
    goals,
    loading: goalsLoading,
    error: goalsError,
    addGoal,
    updateGoal,
    deleteGoal,
    refetch: refetchGoals,
  } = useFinancialGoalsDB();

  const {
    contributions,
    loading: contributionsLoading,
    error: contributionsError,
    addContribution,
    deleteContribution,
  } = useFinancialGoalContributionsDB(selectedGoalId);
  
  const [isGoalFormOpen, setGoalFormOpen] = React.useState(false);
  const [editingGoal, setEditingGoal] = React.useState<FinancialGoalDB | null>(null);
  const [isContributionFormOpen, setContributionFormOpen] = React.useState(false);

  React.useEffect(() => {
    if (goals.length > 0 && !selectedGoalId) {
      setSelectedGoalId(goals[0].id);
    }
    if (goals.length === 0) {
      setSelectedGoalId(null);
    }
  }, [goals, selectedGoalId]);

  const selectedGoal = React.useMemo(() => {
    return goals.find(g => g.id === selectedGoalId) || null;
  }, [goals, selectedGoalId]);

  const progress = React.useMemo(() => {
    if (!selectedGoal) return { current: 0, target: 0, pending: 0, percentage: 0, monthlyNeeded: 0, remainingMonths: 0 };
    const current = selectedGoal.currentAmount || 0;
    const target = selectedGoal.targetAmount;
    const pending = Math.max(0, target - current);
    const percentage = target > 0 ? Math.min(100, (current / target) * 100) : 0;
    
    if (!selectedGoal.deadline || isNaN(new Date(selectedGoal.deadline).getTime())) {
      return { current, target, pending, percentage, monthlyNeeded: 0, remainingMonths: 0 };
    }
    
    const endDate = new Date(selectedGoal.deadline);
    const today = startOfDay(new Date());
    
    let startDate = today;
    if (selectedGoal.startDate && !isNaN(new Date(selectedGoal.startDate).getTime())) {
      const goalStartDate = new Date(selectedGoal.startDate);
      startDate = goalStartDate > today ? goalStartDate : today;
    }
    
    const remainingMonths = differenceInMonths(endDate, startDate) + 1;
    const monthlyNeeded = remainingMonths > 0 ? pending / remainingMonths : 0;

    return { current, target, pending, percentage, monthlyNeeded, remainingMonths };
  }, [selectedGoal, contributions]);

  const handleOpenGoalForm = (goal: FinancialGoalDB | null) => {
    setEditingGoal(goal);
    setGoalFormOpen(true);
  };

  const handleGoalFormSuccess = () => {
    setGoalFormOpen(false);
    setEditingGoal(null);
  };
  
  const handleContributionFormSuccess = () => {
    setContributionFormOpen(false);
  };
  
  const handleDeleteGoal = async (id: string) => {
    const ok = await deleteGoal(id);
    if (ok) {
      toast({ title: "Meta excluída", description: "A meta financeira foi removida." });
    } else {
      toast({ variant: "destructive", title: "Erro!", description: "Não foi possível excluir a meta." });
    }
  };
  
  const handleDeleteContribution = async (id: string) => {
    const ok = await deleteContribution(id);
    if (ok) {
      await refetchGoals();
      toast({ title: "Transferência removida", description: "A movimentação foi removida da meta." });
    } else {
      toast({ variant: "destructive", title: "Erro!", description: "Não foi possível remover a transferência." });
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#04080D] text-slate-100 overflow-x-hidden p-3 sm:p-5 lg:p-6 space-y-6 select-none">
      {/* Luzes orgânicas de fundo no canvas com glow neon suave */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-amber-500/10 blur-[140px]" />
      <div className="pointer-events-none fixed bottom-10 right-1/4 w-[450px] h-[450px] rounded-full bg-emerald-500/10 blur-[130px]" />
      <div className="pointer-events-none fixed top-1/2 -right-20 w-[400px] h-[400px] rounded-full bg-purple-600/10 blur-[140px]" />

      {/* Cabeçalho V2 com Seletores e Botões Unificados */}
      <ZenV2ModuleHeader
        title="Minhas Metas Financeiras"
        subtitle="Acompanhe seus sonhos, progresso acumulado e aportes mensais com visual 3D moderno."
        icon={Target}
        iconColor="amber"
        badge="Planejamento"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          {goals.length > 0 && (
            <Select onValueChange={setSelectedGoalId} value={selectedGoalId || ''}>
              <SelectTrigger className="w-full sm:w-[220px] rounded-2xl bg-slate-950/70 border-white/15 text-white text-xs shadow-inner">
                <SelectValue placeholder="Selecione uma meta" />
              </SelectTrigger>
              <SelectContent className="bg-[#07131D] border-white/10 text-white rounded-2xl">
                {goals.map(goal => (
                  <SelectItem key={goal.id} value={goal.id} className="text-xs">
                    {goal.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <button
            onClick={() => handleOpenGoalForm(null)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-600 hover:from-amber-300 hover:to-yellow-500 text-slate-950 font-bold text-xs shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all hover:scale-[1.02] cursor-pointer"
          >
            <PlusCircle className="h-4 w-4 stroke-[3]" />
            <span>Nova Meta</span>
          </button>
        </div>
      </ZenV2ModuleHeader>

      {/* Gráfico 3D Comparativo Geral */}
      {!goalsLoading && goals.length > 0 && (
        <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 sm:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.36)]">
          <ChartPanel3D
            title="Progresso de todas as metas"
            description="Percentual acumulado em relação ao objetivo desejado de cada meta da família."
            unit="percent"
            allowPie={false}
            data={goals.map(goal => ({
              name: goal.name,
              value: goal.targetAmount > 0 ? ((goal.currentAmount || 0) / goal.targetAmount) * 100 : 0
            }))}
          />
        </div>
      )}

      {/* Modal Dialog Form Nova/Editar Meta */}
      <Dialog open={isGoalFormOpen} onOpenChange={setGoalFormOpen}>
        <DialogContent className="sm:max-w-[450px] max-h-[90vh] overflow-y-auto rounded-3xl border-white/10 bg-[#07131D] text-white">
          <DialogHeader>
            <DialogTitle className="font-headline text-white text-lg">
              {editingGoal ? 'Editar Meta Financeira' : 'Adicionar Nova Meta'}
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs">
              {editingGoal ? 'Atualize os detalhes da sua meta.' : 'Preencha os detalhes da nova meta da família.'}
            </DialogDescription>
          </DialogHeader>
          <GoalForm
            onSubmitSuccess={handleGoalFormSuccess}
            initialData={editingGoal}
            onAddGoal={addGoal}
            onUpdateGoal={updateGoal}
          />
        </DialogContent>
      </Dialog>
      
      {/* Modal Dialog Form Contribuição/Retirada */}
      <Dialog open={isContributionFormOpen} onOpenChange={setContributionFormOpen}>
        <DialogContent className="sm:max-w-[450px] max-h-[90vh] overflow-y-auto rounded-3xl border-white/10 bg-[#07131D] text-white">
          <DialogHeader>
            <DialogTitle className="font-headline text-white text-lg">
              Adicionar Movimentação
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs">
              Registre uma contribuição ou retirada para a meta "{selectedGoal?.name}".
            </DialogDescription>
          </DialogHeader>
          <ContributionForm
            onSubmitSuccess={handleContributionFormSuccess}
            goalId={selectedGoalId || ''}
            onAddContribution={async (data) => {
              const ok = await addContribution(data);
              if (ok) await refetchGoals();
              return ok;
            }}
          />
        </DialogContent>
      </Dialog>

      {!selectedGoal ? (
        <div className="py-20 text-center rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.36)] space-y-4">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-[0_0_30px_rgba(245,158,11,0.25)]">
            <Target className="h-8 w-8 stroke-[1.8]" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">
              {goalsLoading ? 'Carregando metas...' : goals.length === 0 ? 'Nenhuma meta cadastrada' : 'Selecione uma meta'}
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {goalsError || (goals.length === 0 ? 'Comece adicionando seu primeiro objetivo financeiro para acompanhar o progresso.' : 'Escolha uma meta no seletor acima para ver os detalhes.')}
            </p>
          </div>
          {goals.length === 0 && (
            <button
              onClick={() => handleOpenGoalForm(null)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-600 hover:from-amber-300 hover:to-yellow-500 text-slate-950 font-bold text-xs shadow-lg transition-transform hover:scale-105 cursor-pointer"
            >
              <PlusCircle className="h-4 w-4 stroke-[3]" />
              Cadastrar Primeira Meta
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Card Detalhes da Meta Selecionada em Glassmorphism V2 */}
          <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-5 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.36)] space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    {selectedGoal.name}
                  </h2>
                  <span className="text-[10px] sm:text-xs font-bold px-3 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {progress.percentage >= 100 ? 'Meta Conquistada! 🎉' : `${progress.percentage.toFixed(1)}% Concluído`}
                  </span>
                </div>
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-amber-400" />
                  {selectedGoal.startDate && !isNaN(new Date(selectedGoal.startDate).getTime()) &&
                   selectedGoal.deadline && !isNaN(new Date(selectedGoal.deadline).getTime())
                    ? `Período: ${format(new Date(selectedGoal.startDate), 'dd/MM/yyyy', { locale: ptBR })} até ${format(new Date(selectedGoal.deadline), 'dd/MM/yyyy', { locale: ptBR })}`
                    : selectedGoal.deadline && !isNaN(new Date(selectedGoal.deadline).getTime())
                    ? `Prazo limite: ${format(new Date(selectedGoal.deadline), 'dd/MM/yyyy', { locale: ptBR })}`
                    : 'Datas não definidas'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenGoalForm(selectedGoal)}
                  className="rounded-xl border-white/10 bg-slate-950/60 text-slate-200 hover:bg-slate-800 hover:text-white text-xs font-semibold"
                >
                  <Edit className="h-3.5 w-3.5 mr-1 text-cyan-400" />
                  Editar Meta
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl border-rose-500/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 text-xs font-semibold"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" />
                      Excluir
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-3xl border-white/10 bg-[#07131D] text-white">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-headline text-white">
                        Confirmar Exclusão
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-slate-400 text-xs">
                        Tem certeza que deseja excluir a meta "{selectedGoal.name}"? Todas as transferências associadas serão removidas permanentemente.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-xl border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white">
                        Cancelar
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDeleteGoal(selectedGoal.id)}
                        className="rounded-xl bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white font-bold"
                      >
                        Excluir
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>

            {/* Gráfico Visual de Progresso Circular */}
            <div className="flex justify-center py-2">
              <GoalProgressChart progress={progress.percentage} />
            </div>

            {/* 4 Cards KPI Neon Glass da Meta Selecionada */}
            <ZenV2KpiCards
              cards={[
                {
                  title: "Valor Desejado",
                  value: `R$ ${progress.target.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                  delta: "Meta estabelecida",
                  foot: "Objetivo final planejado",
                  icon: Target,
                  variant: "purple",
                },
                {
                  title: "Valor Alcançado",
                  value: `R$ ${progress.current.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                  delta: `${progress.percentage.toFixed(1)}% conquistado`,
                  isPositiveDelta: true,
                  foot: "Total já acumulado",
                  icon: TrendingUp,
                  variant: "emerald",
                },
                {
                  title: "Valor Pendente",
                  value: `R$ ${progress.pending.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                  delta: `${Math.max(0, 100 - progress.percentage).toFixed(1)}% restante`,
                  isPositiveDelta: false,
                  foot: "Saldo para atingir a meta",
                  icon: TrendingDown,
                  variant: "rose",
                },
                {
                  title: "Aporte Mensal Sugerido",
                  value: `R$ ${(progress.monthlyNeeded > 0 ? progress.monthlyNeeded : 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                  delta: progress.remainingMonths > 0 ? `${progress.remainingMonths} ${progress.remainingMonths === 1 ? 'mês restante' : 'meses restantes'}` : "Prazo encerrado",
                  foot: "Economia mensal necessária",
                  icon: Target,
                  variant: "amber",
                },
              ]}
            />
          </div>

          {/* Histórico de Movimentações da Meta */}
          <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-5 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.36)] space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                  <ArrowRightLeft className="h-5 w-5 text-teal-400" />
                  Movimentações & Aportes
                </h3>
                <p className="text-xs text-slate-400">
                  Histórico de aportes e resgates registrados para "{selectedGoal.name}".
                </p>
              </div>

              <button
                onClick={() => setContributionFormOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-slate-950 font-bold text-xs shadow-md transition-all hover:scale-[1.02] cursor-pointer"
              >
                <PlusCircle className="h-4 w-4 stroke-[3]" />
                <span>Adicionar Aporte</span>
              </button>
            </div>

            {contributionsLoading ? (
              <p className="text-center text-xs text-slate-400 py-8">Carregando movimentações...</p>
            ) : contributions.length === 0 ? (
              <div className="text-center py-10 space-y-2">
                <p className="text-sm font-semibold text-white">Nenhum aporte registrado nesta meta</p>
                <p className="text-xs text-slate-400">Clique no botão acima para adicionar a primeira contribuição.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {contributions.map((c) => {
                  const isContribution = c.type === 'contribution';
                  return (
                    <div
                      key={c.id}
                      className="flex items-center justify-between p-3.5 rounded-2xl border border-white/5 bg-[#07131D]/80 hover:bg-[#0A1A27]/90 transition shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border",
                          isContribution
                            ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                            : "bg-rose-500/20 border-rose-500/40 text-rose-400"
                        )}>
                          {isContribution ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white block">
                            {c.description || (isContribution ? 'Aporte na meta' : 'Resgate da meta')}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {format(new Date(c.date), 'dd/MM/yyyy', { locale: ptBR })}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={cn(
                          "text-sm font-black",
                          isContribution ? "text-emerald-400" : "text-rose-400"
                        )}>
                          {isContribution ? '+ ' : '- '}R$ {c.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-3xl border-white/10 bg-[#07131D] text-white">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="font-headline text-white">
                                Confirmar Exclusão
                              </AlertDialogTitle>
                              <AlertDialogDescription className="text-slate-400 text-xs">
                                Deseja remover este lançamento de R$ {c.amount.toFixed(2)}?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="rounded-xl border-white/10 bg-slate-900 text-slate-300">
                                Cancelar
                              </AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteContribution(c.id)}
                                className="rounded-xl bg-destructive hover:bg-destructive/90 text-white font-bold"
                              >
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
