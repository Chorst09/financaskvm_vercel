"use client";

import * as React from 'react';
import { useRenovations } from '@/hooks/useRenovations';
import { useRenovationExpenses } from '@/hooks/useRenovationExpenses';
import { useTransactions } from '@/hooks/useTransactions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
} from "@/components/ui/alert-dialog";
import type { Renovation } from '@/lib/types';
import { format, parseISO, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  PlusCircle, 
  Edit, 
  Trash2, 
  Calendar, 
  DollarSign,
  Hammer,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Shield,
  Box
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';

const statusLabels: Record<Renovation['status'], { label: string; variant: any; icon: any }> = {
  planned: { label: 'Planejada', variant: 'secondary', icon: Clock },
  in_progress: { label: 'Em Andamento', variant: 'default', icon: Hammer },
  completed: { label: 'Concluída', variant: 'outline', icon: CheckCircle2 },
  on_hold: { label: 'Pausada', variant: 'destructive', icon: AlertTriangle },
};

export default function RenovationsPage() {
  const router = useRouter();
  const {
    renovations,
    deleteRenovation,
  } = useRenovations();
  
  const { renovationExpenses } = useRenovationExpenses();
  const { transactions } = useTransactions();
  const { toast } = useToast();

  const [deleteTarget, setDeleteTarget] = React.useState<Renovation | null>(null);

  const handleDeleteConfirmation = (renovation: Renovation) => {
    setDeleteTarget(renovation);
  };

  const executeDelete = () => {
    if (!deleteTarget) return;
    deleteRenovation(deleteTarget.id);
    toast({ title: "Reforma excluída", description: "A reforma foi removida com sucesso." });
    setDeleteTarget(null);
  };

  const getTotalSpent = (renovationId: string) => {
    const expenses = renovationExpenses.filter(exp => exp.renovationId === renovationId);
    const expenseTransactions = expenses.map(exp => 
      transactions.find(t => t.id === exp.transactionId)
    ).filter(Boolean);
    return expenseTransactions.reduce((sum, t) => sum + Math.abs(t!.amount), 0);
  };

  const getSafetyMarginAmount = (renovation: Renovation) => {
    return renovation.totalBudget * (renovation.safetyMarginPercent / 100);
  };

  const getStatusBadge = (status: Renovation['status']) => {
    const config = statusLabels[status];
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  return (
    <div className="relative min-h-screen w-full bg-[#04080D] text-slate-100 overflow-x-hidden p-3 sm:p-5 lg:p-6 space-y-6 select-none">
      {/* Luzes orgânicas de fundo no canvas com glow neon suave */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-amber-500/10 blur-[140px]" />
      <div className="pointer-events-none fixed bottom-10 right-1/4 w-[450px] h-[450px] rounded-full bg-sky-500/10 blur-[130px]" />
      <div className="pointer-events-none fixed top-1/2 -right-20 w-[400px] h-[400px] rounded-full bg-orange-600/10 blur-[140px]" />

      {/* Header */}
      <ZenV2ModuleHeader
        title="Planejamento de Reformas"
        subtitle="Gerencie seus projetos de reforma, controle orçamentos, etapas de obra e compras de materiais."
        icon={Hammer}
        iconColor="amber"
        badge="Obras & Reformas"
      >
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            onClick={() => router.push('/projetos-3d')}
            className="border-white/10 bg-slate-900/60 text-slate-200 hover:text-white rounded-xl text-xs"
          >
            <Box className="mr-1.5 h-4 w-4 text-cyan-400" /> Projetos 3D
          </Button>
          <Button
            onClick={() => router.push('/renovations/new')}
            className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold text-xs rounded-xl shadow-md"
          >
            <PlusCircle className="mr-1.5 h-4 w-4 stroke-[3]" /> Nova Reforma
          </Button>
        </div>
      </ZenV2ModuleHeader>

      <ZenV2KpiCards
        className="mb-6"
        cards={[
          {
            title: "Orçamento Global de Obras",
            value: `R$ ${renovations.reduce((acc, r) => acc + (r.totalBudget || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: `${renovations.length} reformas cadastradas`,
            foot: "Total planejado para reformas",
            icon: DollarSign,
            variant: "cyan",
          },
          {
            title: "Total Executado / Gasto",
            value: `R$ ${renovations.reduce((acc, r) => acc + getTotalSpent(r.id), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: "Materiais e mão de obra",
            foot: "Gastos consolidados",
            icon: TrendingDown,
            variant: "rose",
          },
          {
            title: "Saldo de Contingência",
            value: `R$ ${(renovations.reduce((acc, r) => acc + (r.totalBudget || 0), 0) - renovations.reduce((acc, r) => acc + getTotalSpent(r.id), 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: "Margem livre da obra",
            isPositiveDelta: (renovations.reduce((acc, r) => acc + (r.totalBudget || 0), 0) - renovations.reduce((acc, r) => acc + getTotalSpent(r.id), 0)) >= 0,
            foot: "Disponível para etapas futuras",
            icon: TrendingUp,
            variant: (renovations.reduce((acc, r) => acc + (r.totalBudget || 0), 0) - renovations.reduce((acc, r) => acc + getTotalSpent(r.id), 0)) >= 0 ? "emerald" : "rose",
          },
          {
            title: "Obras em Andamento",
            value: renovations.filter(r => r.status === 'in_progress' || r.status === 'planned').length.toString(),
            delta: "Cronogramas ativos",
            foot: "Projetos em execução",
            icon: Hammer,
            variant: "amber",
          },
        ]}
      />

      {/* Featured 3D Planner Card */}
      <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-sky-950/70 via-indigo-950/50 to-slate-900 border border-sky-500/40 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-sky-500/20 text-sky-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-sky-500/30 uppercase tracking-wider">
              Novo Módulo
            </span>
            <h3 className="text-base font-bold text-white flex items-center gap-1.5">
              <Box className="h-4 w-4 text-sky-400" />
              Projetos 3D, Planta Baixa e Tour 360°
            </h3>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl">
            Crie novos projetos de ambientes 3D, desenhe paredes com medidas reais, adicione portas, janelas e móveis, importe fotos de referências e calcule o orçamento da sua reforma.
          </p>
        </div>
        <Button
          onClick={() => router.push('/projetos-3d')}
          className="bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs shadow-md shrink-0 h-9"
        >
          <Box className="mr-1.5 h-4 w-4" />
          Acessar Projetos 3D
        </Button>
      </div>

      {renovations.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Hammer className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Nenhuma reforma cadastrada</h3>
            <p className="text-muted-foreground text-center mb-6">
              Comece criando seu primeiro projeto de reforma ou utilize diretamente o módulo de Projetos 3D para planejar ambientes.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Button onClick={() => router.push('/renovations/new')}>
                <PlusCircle className="mr-2 h-4 w-4" /> Criar Primeira Reforma
              </Button>
              <Button 
                variant="outline"
                className="border-sky-500/50 text-sky-400 hover:bg-sky-950/30"
                onClick={() => router.push('/projetos-3d')}
              >
                <Box className="mr-2 h-4 w-4" /> Abrir Módulo Projetos 3D
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {renovations.map((renovation) => {
            const totalSpent = getTotalSpent(renovation.id);
            const safetyMarginAmount = getSafetyMarginAmount(renovation);
            const budgetProgress = (totalSpent / renovation.adjustedBudget) * 100;
            const remaining = renovation.adjustedBudget - totalSpent;
            const hasExceededBase = totalSpent > renovation.totalBudget;
            const daysCount = differenceInDays(parseISO(renovation.endDate), parseISO(renovation.startDate)) + 1;
            const isOverBudget = budgetProgress > 100;
            const isNearLimit = budgetProgress >= 80 && budgetProgress < 100;

            return (
              <div key={renovation.id} className="rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.36)] overflow-hidden space-y-4">
                <div className="p-5 sm:p-6 bg-gradient-to-r from-amber-950/60 via-slate-900/80 to-orange-950/60 border-b border-white/10">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-xl sm:text-2xl font-black font-headline text-white">{renovation.name}</h3>
                        {getStatusBadge(renovation.status)}
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-amber-400" />
                          <span>{format(parseISO(renovation.startDate), 'dd/MM/yyyy', { locale: ptBR })} - {format(parseISO(renovation.endDate), 'dd/MM/yyyy', { locale: ptBR })}</span>
                          <span className="ml-1 text-slate-500">({daysCount} {daysCount === 1 ? 'dia' : 'dias'})</span>
                        </div>
                      </div>
                      {renovation.description && (
                        <p className="text-xs text-slate-400 mt-1">{renovation.description}</p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="rounded-xl border-sky-500/30 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 text-xs font-semibold"
                        onClick={() => router.push(`/renovations/${renovation.id}/planner-3d`)}
                        title="Abrir Projeto 3D / 360°"
                      >
                        <Box className="h-4 w-4 mr-1" />
                        3D / 360°
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="rounded-xl border-white/10 bg-slate-950/60 text-slate-200 hover:text-white text-xs font-semibold"
                        onClick={() => router.push(`/renovations/${renovation.id}`)}
                      >
                        Ver Detalhes
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-slate-300 hover:text-white rounded-xl"
                        onClick={() => router.push(`/renovations/${renovation.id}/edit`)}
                      >
                        <Edit className="h-4 w-4 text-cyan-400" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-rose-400 hover:text-rose-300 rounded-xl" 
                        onClick={() => handleDeleteConfirmation(renovation)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="p-5 sm:p-6 space-y-6 pt-0">
                  {/* Resumo Financeiro */}
                  <div className="w-full grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <DollarSign className="h-4 w-4" />
                        Orçamento Base
                      </div>
                      <div className="text-xl font-bold">
                        R$ {renovation.totalBudget.toFixed(2)}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Shield className="h-4 w-4 text-blue-600" />
                        Margem ({renovation.safetyMarginPercent}%)
                      </div>
                      <div className="text-xl font-bold text-blue-600">
                        R$ {safetyMarginAmount.toFixed(2)}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <TrendingDown className="h-4 w-4" />
                        Total Gasto
                      </div>
                      <div className={`text-xl font-bold ${isOverBudget ? 'text-destructive' : hasExceededBase ? 'text-orange-600' : ''}`}>
                        R$ {totalSpent.toFixed(2)}
                      </div>
                      {hasExceededBase && !isOverBudget && (
                        <div className="text-xs text-orange-600">Usando margem</div>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <TrendingUp className="h-4 w-4" />
                        Saldo Restante
                      </div>
                      <div className={`text-xl font-bold ${remaining >= 0 ? 'text-green-600' : 'text-destructive'}`}>
                        R$ {remaining.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {/* Barra de Progresso */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progresso do Orçamento</span>
                      <span className={`font-medium ${isOverBudget ? 'text-destructive' : isNearLimit ? 'text-orange-600' : ''}`}>
                        {budgetProgress.toFixed(1)}%
                      </span>
                    </div>
                    <Progress 
                      value={Math.min(budgetProgress, 100)} 
                      className={isOverBudget ? 'bg-red-100' : isNearLimit ? 'bg-orange-100' : ''}
                    />
                    {isOverBudget && (
                      <div className="flex items-center gap-2 text-sm text-destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <span>Orçamento excedido em R$ {Math.abs(remaining).toFixed(2)}</span>
                      </div>
                    )}
                    {isNearLimit && !isOverBudget && (
                      <div className="flex items-center gap-2 text-sm text-orange-600">
                        <AlertTriangle className="h-4 w-4" />
                        <span>Atenção! Você já utilizou {budgetProgress.toFixed(1)}% do orçamento</span>
                      </div>
                    )}
                  </div>

                  {/* Etapas */}
                  {renovation.stages.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-sm font-medium">
                        Etapas: {renovation.stages.filter(s => s.status === 'completed').length} / {renovation.stages.length} concluídas
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {renovation.stages.slice(0, 5).map(stage => (
                          <Badge key={stage.id} variant={stage.status === 'completed' ? 'default' : 'outline'}>
                            {stage.name}
                          </Badge>
                        ))}
                        {renovation.stages.length > 5 && (
                          <Badge variant="secondary">+{renovation.stages.length - 5} mais</Badge>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta reforma? Esta ação não pode ser desfeita.
              As despesas vinculadas não serão excluídas, apenas desvinculadas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteTarget(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={executeDelete} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
