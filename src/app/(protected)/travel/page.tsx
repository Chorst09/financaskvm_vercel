"use client";

import * as React from 'react';
import { useTravelEvents } from '@/hooks/useTravelEvents';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { TravelForm } from '@/components/travel/travel-form';
import { TravelHero } from '@/components/travel/travel-hero';
import type { TravelEvent, TravelCategory, TravelExpense } from '@/lib/types';
import { format, parseISO, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  PlusCircle,
  Edit,
  Trash2,
  MapPin,
  Calendar,
  DollarSign,
  Plane,
  TrendingUp,
  TrendingDown,
  Navigation,
  Receipt,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';

const travelCategoryLabels: Record<TravelCategory, string> = {
  hospedagem: 'Hospedagem',
  aereo: 'Aéreo/Transporte',
  alimentacao: 'Alimentação',
  passeios: 'Passeios e Lazer',
  transporte: 'Transporte Local',
  compras: 'Compras',
  outros: 'Outros',
};

const travelCategoryIcons: Record<TravelCategory, string> = {
  hospedagem: '🏨',
  aereo: '✈️',
  alimentacao: '🍽️',
  passeios: '🎡',
  transporte: '🚗',
  compras: '🛍️',
  outros: '📋',
};

// ─── Dialog de Lançar Despesa ────────────────────────────────────────────────
interface AddExpenseDialogProps {
  travel: TravelEvent;
  onAdd: (travelId: string, expense: Omit<TravelExpense, 'id'>) => void;
}

function AddExpenseDialog({ travel, onAdd }: AddExpenseDialogProps) {
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [description, setDescription] = React.useState('');
  const [amount, setAmount] = React.useState('');
  const [category, setCategory] = React.useState<TravelCategory>('outros');
  const [date, setDate] = React.useState(format(new Date(), 'yyyy-MM-dd'));
  const [notes, setNotes] = React.useState('');

  const reset = () => {
    setDescription('');
    setAmount('');
    setCategory('outros');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setNotes('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!description.trim()) {
      toast({ variant: 'destructive', title: 'Descrição obrigatória' });
      return;
    }
    if (!parsedAmount || parsedAmount <= 0) {
      toast({ variant: 'destructive', title: 'Valor inválido' });
      return;
    }
    onAdd(travel.id, {
      description: description.trim(),
      amount: parsedAmount,
      category,
      date: new Date(date + 'T12:00:00').toISOString(),
      notes: notes.trim() || undefined,
    });
    toast({ title: 'Despesa lançada!', description: `R$ ${parsedAmount.toFixed(2)} em ${travelCategoryLabels[category]}` });
    reset();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1">
          <Receipt className="h-4 w-4" />
          Lançar Despesa
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Lançar Despesa — {travel.name}</DialogTitle>
          <DialogDescription>Registre um gasto desta viagem por categoria.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1">
            <Label htmlFor="exp-desc">Descrição *</Label>
            <Input
              id="exp-desc"
              placeholder="Ex: Jantar restaurante, Hotel, Ingresso museu..."
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="exp-amount">Valor (R$) *</Label>
              <Input
                id="exp-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="exp-date">Data *</Label>
              <Input
                id="exp-date"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="exp-cat">Categoria *</Label>
            <Select value={category} onValueChange={v => setCategory(v as TravelCategory)}>
              <SelectTrigger id="exp-cat">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(travelCategoryLabels) as [TravelCategory, string][]).map(([val, label]) => (
                  <SelectItem key={val} value={val}>
                    {travelCategoryIcons[val]} {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="exp-notes">Observações (opcional)</Label>
            <Textarea
              id="exp-notes"
              placeholder="Detalhes adicionais..."
              className="resize-none h-16"
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>

          <div className="flex gap-2 pt-1">
            <Button type="submit" className="flex-1">Salvar Despesa</Button>
            <Button type="button" variant="outline" onClick={() => { reset(); setOpen(false); }}>
              Cancelar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Página Principal ────────────────────────────────────────────────────────
export default function TravelPage() {
  const router = useRouter();
  const {
    travelEvents,
    addTravelEvent,
    updateTravelEvent,
    deleteTravelEvent,
    addExpenseToTravel,
    deleteExpenseFromTravel,
  } = useTravelEvents();

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingTravel, setEditingTravel] = React.useState<TravelEvent | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<TravelEvent | null>(null);
  const [deleteExpenseTarget, setDeleteExpenseTarget] = React.useState<{ travelId: string; expenseId: string } | null>(null);
  const { toast } = useToast();

  const handleOpenFormForEdit = (travel: TravelEvent) => {
    setEditingTravel(travel);
    setIsFormOpen(true);
  };

  const handleOpenFormForAdd = () => {
    setEditingTravel(null);
    setIsFormOpen(true);
  };

  const handleFormSubmitSuccess = () => {
    setIsFormOpen(false);
    setEditingTravel(null);
  };

  const executeDelete = () => {
    if (!deleteTarget) return;
    deleteTravelEvent(deleteTarget.id);
    toast({ title: 'Viagem excluída', description: 'A viagem foi removida com sucesso.' });
    setDeleteTarget(null);
  };

  const executeDeleteExpense = () => {
    if (!deleteExpenseTarget) return;
    deleteExpenseFromTravel(deleteExpenseTarget.travelId, deleteExpenseTarget.expenseId);
    toast({ title: 'Despesa removida' });
    setDeleteExpenseTarget(null);
  };

  const getTotalSpent = (travel: TravelEvent) => {
    const expensesTotal = (travel.expenses || []).reduce((sum, e) => sum + e.amount, 0);
    const transportTotal = travel.transportCosts?.totalCost || 0;
    return expensesTotal + transportTotal;
  };

  const getSpentByCategory = (travel: TravelEvent): Record<TravelCategory, number> => {
    const result = {} as Record<TravelCategory, number>;
    for (const exp of travel.expenses || []) {
      result[exp.category] = (result[exp.category] || 0) + exp.amount;
    }
    return result;
  };

  const getStatusBadge = (status: TravelEvent['status']) => {
    const cfg = {
      planned: { variant: 'secondary' as const, label: 'Planejada' },
      ongoing: { variant: 'default' as const, label: 'Em Andamento' },
      completed: { variant: 'outline' as const, label: 'Concluída' },
    }[status];
    return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
  };

  return (
    <div className="relative min-h-screen w-full bg-[#04080D] text-slate-100 overflow-x-hidden p-3 sm:p-5 lg:p-6 space-y-6 select-none">
      {/* Luzes orgânicas de fundo no canvas com glow neon suave */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-sky-500/10 blur-[140px]" />
      <div className="pointer-events-none fixed bottom-10 right-1/4 w-[450px] h-[450px] rounded-full bg-blue-500/10 blur-[130px]" />
      <div className="pointer-events-none fixed top-1/2 -right-20 w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-[140px]" />

      <TravelHero />

      <ZenV2KpiCards
        className="mb-6"
        cards={[
          {
            title: "Orçamento Global",
            value: `R$ ${travelEvents.reduce((acc, t) => acc + (t.totalBudget || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: `${travelEvents.length} viagens`,
            foot: "Total planejado para lazer",
            icon: DollarSign,
            variant: "cyan",
          },
          {
            title: "Total Gasto",
            value: `R$ ${travelEvents.reduce((acc, t) => acc + getTotalSpent(t), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: "Passagens, hospedagem e despesas",
            foot: "Lançamentos realizados",
            icon: TrendingDown,
            variant: "rose",
          },
          {
            title: "Saldo Restante",
            value: `R$ ${(travelEvents.reduce((acc, t) => acc + (t.totalBudget || 0), 0) - travelEvents.reduce((acc, t) => acc + getTotalSpent(t), 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: "Margem orçamentária",
            isPositiveDelta: (travelEvents.reduce((acc, t) => acc + (t.totalBudget || 0), 0) - travelEvents.reduce((acc, t) => acc + getTotalSpent(t), 0)) >= 0,
            foot: "Saldo livre para curtir",
            icon: TrendingUp,
            variant: (travelEvents.reduce((acc, t) => acc + (t.totalBudget || 0), 0) - travelEvents.reduce((acc, t) => acc + getTotalSpent(t), 0)) >= 0 ? "emerald" : "rose",
          },
          {
            title: "Destinos Cadastrados",
            value: travelEvents.length.toString(),
            delta: "Roteiros e experiências",
            foot: "Viagens no planejamento",
            icon: Plane,
            variant: "purple",
          },
        ]}
      />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenFormForAdd}>
              <PlusCircle className="mr-2 h-4 w-4" /> Nova Viagem
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-headline">
                {editingTravel ? 'Editar Viagem' : 'Nova Viagem'}
              </DialogTitle>
              <DialogDescription>
                {editingTravel ? 'Atualize os detalhes da viagem.' : 'Crie um novo planejamento de viagem.'}
              </DialogDescription>
            </DialogHeader>
            <TravelForm
              onSubmitSuccess={handleFormSubmitSuccess}
              initialData={editingTravel}
              onAddTravelEvent={addTravelEvent}
              onUpdateTravelEvent={updateTravelEvent}
            />
          </DialogContent>
        </Dialog>
      </div>

      {travelEvents.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Plane className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Nenhuma viagem planejada</h3>
            <p className="text-muted-foreground text-center mb-6">
              Comece criando sua primeira viagem para acompanhar gastos e orçamento
            </p>
            <Button onClick={handleOpenFormForAdd}>
              <PlusCircle className="mr-2 h-4 w-4" /> Criar Primeira Viagem
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {travelEvents.map((travel) => {
            const totalSpent = getTotalSpent(travel);
            const spentByCategory = getSpentByCategory(travel);
            const budgetProgress = travel.totalBudget > 0 ? (totalSpent / travel.totalBudget) * 100 : 0;
            const remaining = travel.totalBudget - totalSpent;
            const daysCount = differenceInDays(parseISO(travel.endDate), parseISO(travel.startDate)) + 1;
            const sortedExpenses = [...(travel.expenses || [])].sort(
              (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
            );

            return (
              <div key={travel.id} className="rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.36)] overflow-hidden">
                {/* ── Cabeçalho ── */}
                <div className="p-5 sm:p-6 bg-gradient-to-r from-sky-950/60 via-slate-900/80 to-indigo-950/60 border-b border-white/10">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-xl sm:text-2xl font-black font-headline text-white">{travel.name}</h3>
                        {getStatusBadge(travel.status)}
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-sky-400" />
                          <span className="text-slate-200 font-semibold">{travel.destination}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-amber-400" />
                          <span>{format(parseISO(travel.startDate), 'dd/MM/yyyy', { locale: ptBR })} –{' '}
                          {format(parseISO(travel.endDate), 'dd/MM/yyyy', { locale: ptBR })}</span>
                          <span className="ml-1 text-slate-400">({daysCount} {daysCount === 1 ? 'dia' : 'dias'})</span>
                        </div>
                      </div>
                      {travel.description && (
                        <p className="text-xs text-slate-400">{travel.description}</p>
                      )}

                      {/* Custos de Transporte */}
                      {travel.transportCosts && (
                        <div className="mt-2 p-3 bg-[#07131D]/80 rounded-2xl border border-white/10 text-xs text-slate-300">
                          <div className="flex items-center gap-2 mb-2">
                            <span>{travel.travelType === 'car' ? '🚗' : travel.travelType === 'plane' ? '✈️' : '🚌'}</span>
                            <span className="font-bold text-sky-300">Custos de Transporte Calculados</span>
                          </div>
                          <div className="grid grid-cols-2 gap-1 text-[11px]">
                            <span className="text-slate-400">Veículo: <span className="font-semibold text-white">{travel.transportCosts.vehicleName}</span></span>
                            <span className="text-slate-400">Distância: <span className="font-semibold text-white">{travel.transportCosts.distance} km</span></span>
                            <span className="text-slate-400">Combustível: <span className="font-bold text-sky-300">R$ {travel.transportCosts.fuelCost?.toFixed(2)}</span></span>
                            <span className="text-slate-400">Pedágios: <span className="font-bold text-amber-300">R$ {travel.transportCosts.tollCost?.toFixed(2)}</span></span>
                            <span className="col-span-2 text-slate-400">Total Transporte: <span className="font-black text-emerald-400">R$ {travel.transportCosts.totalCost?.toFixed(2)}</span>
                              {travel.transportCosts.isRoundTrip && <Badge variant="secondary" className="ml-2 text-[10px]">Ida e Volta</Badge>}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Ações do card */}
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <Button variant="outline" size="sm" onClick={() => router.push(`/travel/${travel.id}/routes`)} className="rounded-xl border-white/10 bg-slate-950/60 text-slate-200 hover:text-white text-xs">
                        <Navigation className="h-4 w-4 mr-1 text-sky-400" /> Rotas
                      </Button>
                      <AddExpenseDialog travel={travel} onAdd={addExpenseToTravel} />
                      <Button variant="ghost" size="sm" onClick={() => handleOpenFormForEdit(travel)} className="text-slate-300 hover:text-white rounded-xl">
                        <Edit className="h-4 w-4 text-cyan-400" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-rose-400 hover:text-rose-300 rounded-xl"
                        onClick={() => setDeleteTarget(travel)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-6">
                  {/* ── Resumo Financeiro ── */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <DollarSign className="h-4 w-4" /> Orçamento Total
                      </div>
                      <div className="text-2xl font-bold">R$ {travel.totalBudget.toFixed(2)}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <TrendingDown className="h-4 w-4" /> Total Gasto
                      </div>
                      <div className="text-2xl font-bold text-destructive">R$ {totalSpent.toFixed(2)}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <TrendingUp className="h-4 w-4" /> Saldo Restante
                      </div>
                      <div className={`text-2xl font-bold ${remaining >= 0 ? 'text-green-600' : 'text-destructive'}`}>
                        R$ {remaining.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {/* Barra de progresso */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progresso do Orçamento</span>
                      <span className="font-medium">{budgetProgress.toFixed(1)}%</span>
                    </div>
                    <Progress value={Math.min(budgetProgress, 100)} className={budgetProgress > 100 ? 'bg-red-100' : ''} />
                    {budgetProgress > 100 && (
                      <p className="text-sm text-destructive">⚠️ Orçamento excedido em R$ {Math.abs(remaining).toFixed(2)}</p>
                    )}
                  </div>

                  <Separator />

                  {/* ── Orçamento vs Realizado por Categoria ── */}
                  {travel.budgetByCategory.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="font-semibold text-sm">Orçamento vs. Realizado por Categoria</h4>
                      <div className="space-y-3">
                        {travel.budgetByCategory.map((bi, idx) => {
                          const spent = spentByCategory[bi.category] || 0;
                          const pct = bi.budgetedAmount > 0 ? (spent / bi.budgetedAmount) * 100 : 0;
                          const rem = bi.budgetedAmount - spent;
                          return (
                            <div key={idx} className="space-y-1">
                              <div className="flex justify-between items-center text-sm">
                                <span className="font-medium">
                                  {travelCategoryIcons[bi.category]} {travelCategoryLabels[bi.category]}
                                </span>
                                <span>
                                  <span className="text-destructive font-medium">R$ {spent.toFixed(2)}</span>
                                  <span className="text-muted-foreground"> / R$ {bi.budgetedAmount.toFixed(2)}</span>
                                </span>
                              </div>
                              <Progress value={Math.min(pct, 100)} />
                              <div className="flex justify-between text-xs text-muted-foreground">
                                <span>{pct.toFixed(1)}% utilizado</span>
                                <span className={rem >= 0 ? 'text-green-600' : 'text-destructive'}>
                                  {rem >= 0 ? `Restam R$ ${rem.toFixed(2)}` : `Excedeu R$ ${Math.abs(rem).toFixed(2)}`}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ── Despesas Lançadas ── */}
                  {sortedExpenses.length > 0 && (
                    <>
                      <Separator />
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-sm flex items-center gap-2">
                            <Receipt className="h-4 w-4" />
                            Despesas Lançadas ({sortedExpenses.length})
                          </h4>
                          <span className="text-xs text-muted-foreground">
                            Total: <span className="font-semibold text-destructive">
                              R$ {sortedExpenses.reduce((s, e) => s + e.amount, 0).toFixed(2)}
                            </span>
                          </span>
                        </div>

                        <div className="space-y-2">
                          {sortedExpenses.map(exp => (
                            <div key={exp.id}
                              className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="text-lg shrink-0">{travelCategoryIcons[exp.category]}</span>
                                <div className="min-w-0">
                                  <p className="text-sm font-medium truncate">{exp.description}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {travelCategoryLabels[exp.category]} · {format(parseISO(exp.date), 'dd/MM/yyyy', { locale: ptBR })}
                                  </p>
                                  {exp.notes && (
                                    <p className="text-xs text-muted-foreground italic truncate">{exp.notes}</p>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0 ml-2">
                                <span className="text-sm font-bold text-destructive">
                                  R$ {exp.amount.toFixed(2)}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                  onClick={() => setDeleteExpenseTarget({ travelId: travel.id, expenseId: exp.id })}
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {/* Quando não há despesas */}
                  {sortedExpenses.length === 0 && (
                    <div className="text-center py-4 text-sm text-muted-foreground">
                      Nenhuma despesa lançada ainda.{' '}
                      <button
                        type="button"
                        className="text-primary underline"
                        onClick={() => {
                          // simula clique no botão Lançar Despesa — abrido pelo AddExpenseDialog já presente no header
                        }}
                      >
                        Use "Lançar Despesa" para registrar gastos.
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* AlertDialog — excluir viagem */}
      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a viagem "{deleteTarget?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteTarget(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={executeDelete} className="bg-destructive hover:bg-destructive/90">
              Excluir Viagem
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* AlertDialog — excluir despesa */}
      <AlertDialog open={!!deleteExpenseTarget} onOpenChange={open => !open && setDeleteExpenseTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Despesa</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja remover esta despesa da viagem?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteExpenseTarget(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={executeDeleteExpense} className="bg-destructive hover:bg-destructive/90">
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
