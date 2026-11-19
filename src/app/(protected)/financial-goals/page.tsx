
"use client";

import * as React from 'react';
import { useFinancialGoalsDB } from '@/hooks/useFinancialGoalsDB';
import { useFinancialGoalContributionsDB } from '@/hooks/useFinancialGoalContributionsDB';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { FinancialGoalDB } from '@/hooks/useFinancialGoalsDB';
import { GoalForm } from '@/components/financial-goals/goal-form';
import { ContributionForm } from '@/components/financial-goals/contribution-form';
import { ChartPanel3D } from '@/components/ui/chart-panel-3d';
import { GoalProgressChart } from '@/components/financial-goals/goal-progress-chart';
import { PlusCircle, Edit, Trash2, TrendingUp, TrendingDown, Target } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, differenceInMonths, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';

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
    
    // Verificar se deadline é válido
    if (!selectedGoal.deadline || isNaN(new Date(selectedGoal.deadline).getTime())) {
      return { current, target, pending, percentage, monthlyNeeded: 0, remainingMonths: 0 };
    }
    
    const endDate = new Date(selectedGoal.deadline);
    const today = startOfDay(new Date());
    
    // Usar startDate da meta se existir, senão usar hoje
    let startDate = today;
    if (selectedGoal.startDate && !isNaN(new Date(selectedGoal.startDate).getTime())) {
      const goalStartDate = new Date(selectedGoal.startDate);
      // Se a data inicial da meta for no futuro, usar ela; senão usar hoje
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
    <div className="w-full p-3 sm:p-6 md:p-8 space-y-6">
      <ZenV2ModuleHeader
        title="Minhas Metas Financeiras"
        subtitle="Acompanhe seus sonhos, progresso acumulado e projeções mensais"
        icon={Target}
        iconColor="amber"
        badge="Planejamento"
      >
        <button
          onClick={() => handleOpenGoalForm(null)}
          className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-600 hover:from-amber-300 hover:to-yellow-500 text-slate-950 font-bold text-xs shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all hover:scale-[1.02] cursor-pointer"
        >
          <PlusCircle className="h-4 w-4 stroke-[2.5]" />
          <span>Nova Meta</span>
        </button>
      </ZenV2ModuleHeader>

      {!goalsLoading && goals.length > 0 && <ChartPanel3D title="Progresso de todas as metas" description="Percentual já acumulado em relação ao valor desejado de cada meta. Compare o avanço dos seus objetivos." unit="percent" allowPie={false} data={goals.map(goal => ({ name: goal.name, value: goal.targetAmount > 0 ? (goal.currentAmount || 0) / goal.targetAmount * 100 : 0 }))} />}
      <Dialog open={isGoalFormOpen} onOpenChange={setGoalFormOpen}>
        <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-headline">{editingGoal ? 'Editar Meta Financeira' : 'Adicionar Nova Meta'}</DialogTitle>
            <DialogDescription>{editingGoal ? 'Atualize os detalhes da sua meta.' : 'Preencha os detalhes da nova meta.'}</DialogDescription>
          </DialogHeader>
          <GoalForm
            onSubmitSuccess={handleGoalFormSuccess}
            initialData={editingGoal}
            onAddGoal={addGoal}
            onUpdateGoal={updateGoal}
          />
        </DialogContent>
      </Dialog>
      
      <Dialog open={isContributionFormOpen} onOpenChange={setContributionFormOpen}>
        <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-headline">Adicionar Contribuição/Retirada</DialogTitle>
             <DialogDescription>Registre uma movimentação para a meta "{selectedGoal?.name}".</DialogDescription>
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
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-headline font-semibold">Metas Financeiras</h1>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {goals.length > 0 && (
            <Select onValueChange={setSelectedGoalId} value={selectedGoalId || ''}>
              <SelectTrigger className="w-full sm:w-[250px]">
                <SelectValue placeholder="Selecione uma meta" />
              </SelectTrigger>
              <SelectContent>
                {goals.map(goal => (
                  <SelectItem key={goal.id} value={goal.id}>{goal.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button onClick={() => handleOpenGoalForm(null)}>
            <PlusCircle className="mr-2 h-4 w-4" /> Nova Meta
          </Button>
        </div>
      </div>
      
      {!selectedGoal ? (
        <Card className="text-center py-12 border-l-4 border-l-slate-500 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900/20 dark:to-slate-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
                <div className="p-4 rounded-full bg-slate-500 w-fit mx-auto">
                  <Target className="h-12 w-12 text-white" />
                </div>
                <CardTitle className="mt-4 font-headline text-slate-800 dark:text-slate-200">
                  {goalsLoading
                    ? 'Carregando metas...'
                    : goals.length === 0
                    ? 'Nenhuma meta financeira criada'
                    : 'Selecione uma meta'}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <CardDescription className="text-slate-600 dark:text-slate-400">
                  {goalsError
                    ? goalsError
                    : goalsLoading
                    ? 'Buscando suas metas financeiras no servidor.'
                    : goals.length === 0
                    ? 'Comece adicionando sua primeira meta para acompanhar seu progresso.'
                    : 'Escolha uma meta no seletor acima para ver os detalhes.'}
                </CardDescription>
                {goals.length === 0 && (
                  <Button className="mt-4" onClick={() => handleOpenGoalForm(null)}>
                      <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Primeira Meta
                  </Button>
                )}
            </CardContent>
        </Card>
      ) : (
        <div className="w-full p-8 space-y-6">
            <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="flex-row items-start justify-between">
                    <div>
                        <CardTitle className="font-headline text-2xl text-blue-800 dark:text-blue-200">{selectedGoal.name}</CardTitle>
                        <CardDescription className="text-blue-600 dark:text-blue-400">
                          {selectedGoal.startDate && !isNaN(new Date(selectedGoal.startDate).getTime()) && 
                           selectedGoal.deadline && !isNaN(new Date(selectedGoal.deadline).getTime()) 
                            ? `De ${format(new Date(selectedGoal.startDate), 'dd/MM/yyyy', { locale: ptBR })} até ${format(new Date(selectedGoal.deadline), 'dd/MM/yyyy', { locale: ptBR })}`
                            : selectedGoal.deadline && !isNaN(new Date(selectedGoal.deadline).getTime())
                            ? `Até ${format(new Date(selectedGoal.deadline), 'dd/MM/yyyy', { locale: ptBR })}`
                            : 'Datas não definidas'}
                        </CardDescription>
                    </div>
                    <div className="flex items-center">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenGoalForm(selectedGoal)} className="mr-1">
                            <Edit className="h-4 w-4" />
                            <span className="sr-only">Editar Meta</span>
                        </Button>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                    <AlertDialogDescription>Tem certeza que deseja excluir a meta "{selectedGoal.name}"? Todas as contribuições associadas a ela também serão removidas.</AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteGoal(selectedGoal.id)} className="bg-destructive hover:bg-destructive/90">Excluir</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </CardHeader>
                <CardContent className="w-full space-y-6">
                    <div className="flex justify-center">
                        <GoalProgressChart progress={progress.percentage} />
                    </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
                            <CardHeader className="pb-2">
                              <div className="flex items-center gap-2">
                                <div className="p-2 rounded-full bg-purple-500">
                                  <Target className="h-4 w-4 text-white" />
                                </div>
                                <CardTitle className="text-sm font-medium text-purple-800 dark:text-purple-200">Valor Desejado</CardTitle>
                              </div>
                            </CardHeader>
                            <CardContent><p className="text-2xl font-bold text-purple-700 dark:text-purple-300">R$ {progress.target.toFixed(2)}</p></CardContent>
                        </Card>
                         <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
                            <CardHeader className="pb-2">
                              <div className="flex items-center gap-2">
                                <div className="p-2 rounded-full bg-green-500">
                                  <TrendingUp className="h-4 w-4 text-white" />
                                </div>
                                <CardTitle className="text-sm font-medium text-green-800 dark:text-green-200">Valor Alcançado</CardTitle>
                              </div>
                            </CardHeader>
                            <CardContent><p className="text-2xl font-bold text-green-700 dark:text-green-300">R$ {progress.current.toFixed(2)}</p></CardContent>
                        </Card>
                        <Card className="border-l-4 border-l-red-500 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
                            <CardHeader className="pb-2">
                              <div className="flex items-center gap-2">
                                <div className="p-2 rounded-full bg-red-500">
                                  <TrendingDown className="h-4 w-4 text-white" />
                                </div>
                                <CardTitle className="text-sm font-medium text-red-800 dark:text-red-200">Valor Pendente</CardTitle>
                              </div>
                            </CardHeader>
                            <CardContent><p className="text-2xl font-bold text-red-700 dark:text-red-300">R$ {progress.pending.toFixed(2)}</p></CardContent>
                        </Card>
                        <Card className="sm:col-span-2 lg:col-span-2 border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
                            <CardHeader className="pb-2">
                              <div className="flex items-center gap-2">
                                <div className="p-2 rounded-full bg-orange-500">
                                  <Target className="h-4 w-4 text-white" />
                                </div>
                                <CardTitle className="text-sm font-medium text-orange-800 dark:text-orange-200">Valor Mensal Necessário</CardTitle>
                              </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">R$ {progress.monthlyNeeded > 0 ? progress.monthlyNeeded.toFixed(2) : '0.00'}</p>
                                <p className="text-xs text-orange-600 dark:text-orange-400">
                                  {progress.remainingMonths > 0 
                                    ? `Faltam ${progress.remainingMonths} ${progress.remainingMonths === 1 ? 'mês' : 'meses'} para atingir a meta.`
                                    : 'Prazo expirado ou não definido.'}
                                </p>
                            </CardContent>
                        </Card>
                        <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
                            <CardHeader className="pb-2">
                              <div className="flex items-center gap-2">
                                <div className="p-2 rounded-full bg-blue-500">
                                  <Target className="h-4 w-4 text-white" />
                                </div>
                                <CardTitle className="text-sm font-medium text-blue-800 dark:text-blue-200">Progresso</CardTitle>
                              </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{progress.percentage.toFixed(1)}%</p>
                                <p className="text-xs text-blue-600 dark:text-blue-400">Da meta alcançada</p>
                            </CardContent>
                        </Card>
                     </div>
                </CardContent>
            </Card>

            <Card className="border-l-4 border-l-teal-500 bg-gradient-to-br from-teal-50 to-teal-100 dark:from-teal-900/20 dark:to-teal-800/20 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader>
                     <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                         <div>
                            <div className="flex items-center gap-2 mb-2">
                              <div className="p-2 rounded-full bg-teal-500">
                                <TrendingUp className="h-5 w-5 text-white" />
                              </div>
                              <CardTitle className="font-headline text-teal-800 dark:text-teal-200">Transferências</CardTitle>
                            </div>
                            <CardDescription className="text-teal-600 dark:text-teal-400">Histórico de contribuições e retiradas da meta.</CardDescription>
                         </div>
                        <Button onClick={() => setContributionFormOpen(true)}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Transferência
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Data</TableHead>
                                <TableHead>Tipo</TableHead>
                                <TableHead>Descrição</TableHead>
                                <TableHead className="text-right">Valor</TableHead>
                                <TableHead className="text-center">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {contributionsError ? (
                              <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-destructive">
                                  {contributionsError}
                                </TableCell>
                              </TableRow>
                            ) : contributionsLoading ? (
                              <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                  Carregando transferências...
                                </TableCell>
                              </TableRow>
                            ) : contributions.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                  Nenhuma transferência registrada.
                                </TableCell>
                              </TableRow>
                            ) : (
                              contributions.map((c) => {
                                const isContribution = c.type === 'contribution';
                                return (
                                  <TableRow key={c.id}>
                                    <TableCell>{format(new Date(c.date), 'dd/MM/yyyy', { locale: ptBR })}</TableCell>
                                    <TableCell>
                                      <Badge variant={isContribution ? "secondary" : "destructive"}>
                                        {isContribution ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}
                                        {isContribution ? 'Entrada' : 'Saída'}
                                      </Badge>
                                    </TableCell>
                                    <TableCell>{c.description}</TableCell>
                                    <TableCell className={`text-right font-medium ${isContribution ? 'text-green-600' : 'text-destructive'}`}>
                                      R$ {c.amount.toFixed(2)}
                                    </TableCell>
                                    <TableCell className="text-center">
                                      <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                          <AlertDialogHeader>
                                            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                            <AlertDialogDescription>Tem certeza que deseja excluir esta transferência?</AlertDialogDescription>
                                          </AlertDialogHeader>
                                          <AlertDialogFooter>
                                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDeleteContribution(c.id)} className="bg-destructive hover:bg-destructive/90">Excluir</AlertDialogAction>
                                          </AlertDialogFooter>
                                        </AlertDialogContent>
                                      </AlertDialog>
                                    </TableCell>
                                  </TableRow>
                                );
                              })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
      )}
    </div>
  );
}
