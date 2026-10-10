"use client";

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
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
} from '@/components/ui/alert-dialog';
import { CheckCircle2, Circle, ListTodo, Plus, SkipForward, Trash2, CalendarDays } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export interface PlanAction {
  id: string;
  planId: string;
  userId: string;
  title: string;
  description?: string | null;
  dueDate?: string | null;
  status: 'pending' | 'done' | 'skipped';
  order: number;
  createdAt: string;
  updatedAt: string;
}

interface PlanActionsProps {
  planId: string;
}

export function PlanActions({ planId }: PlanActionsProps) {
  const { toast } = useToast();
  const [actions, setActions] = React.useState<PlanAction[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<string | null>(null);

  // Form state
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [dueDate, setDueDate] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const fetchActions = React.useCallback(async () => {
    if (!planId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/financial-plans/${planId}/actions`);
      if (res.ok) {
        const data = await res.json();
        setActions(data);
      }
    } catch (e) {
      console.error('Erro ao carregar ações:', e);
    } finally {
      setLoading(false);
    }
  }, [planId]);

  React.useEffect(() => {
    fetchActions();
  }, [fetchActions]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/financial-plans/${planId}/actions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          dueDate: dueDate || null,
          order: actions.length,
        }),
      });
      if (res.ok) {
        const newAction = await res.json();
        setActions(prev => [...prev, newAction]);
        setTitle('');
        setDescription('');
        setDueDate('');
        setIsAddOpen(false);
        toast({ title: 'Ação adicionada!' });
      } else {
        toast({ variant: 'destructive', title: 'Erro ao adicionar ação' });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleStatusToggle = async (action: PlanAction) => {
    const nextStatus = action.status === 'done' ? 'pending' : 'done';
    try {
      const res = await fetch(`/api/financial-plans/${planId}/actions/${action.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setActions(prev => prev.map(a => a.id === updated.id ? updated : a));
      }
    } catch (e) {
      toast({ variant: 'destructive', title: 'Erro ao atualizar ação' });
    }
  };

  const handleSkip = async (action: PlanAction) => {
    try {
      const res = await fetch(`/api/financial-plans/${planId}/actions/${action.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'skipped' }),
      });
      if (res.ok) {
        const updated = await res.json();
        setActions(prev => prev.map(a => a.id === updated.id ? updated : a));
      }
    } catch (e) {
      toast({ variant: 'destructive', title: 'Erro ao pular ação' });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/financial-plans/${planId}/actions/${deleteTarget}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setActions(prev => prev.filter(a => a.id !== deleteTarget));
        toast({ title: 'Ação removida' });
      }
    } finally {
      setDeleteTarget(null);
    }
  };

  const done = actions.filter(a => a.status === 'done').length;
  const total = actions.length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  const statusIcon = (status: PlanAction['status']) => {
    if (status === 'done') return <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />;
    if (status === 'skipped') return <SkipForward className="h-5 w-5 text-muted-foreground shrink-0" />;
    return <Circle className="h-5 w-5 text-muted-foreground shrink-0" />;
  };

  const statusBadge = (status: PlanAction['status']) => {
    if (status === 'done') return <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">Concluída</Badge>;
    if (status === 'skipped') return <Badge variant="secondary">Pulada</Badge>;
    return <Badge variant="outline">Pendente</Badge>;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListTodo className="h-5 w-5 text-primary" />
          <h4 className="font-semibold">Ações do Planejamento</h4>
          {total > 0 && (
            <Badge variant="secondary" className="text-xs">
              {done}/{total} — {progress}%
            </Badge>
          )}
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline">
              <Plus className="h-4 w-4 mr-1" /> Nova Ação
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[440px]">
            <DialogHeader>
              <DialogTitle>Nova Ação</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 pt-2">
              <div className="space-y-1">
                <label className="text-sm font-medium">Título *</label>
                <Input
                  placeholder="Ex: Guardar R$ 500 por mês, Pesquisar financiamento..."
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Descrição (opcional)</label>
                <Textarea
                  placeholder="Detalhes sobre esta ação..."
                  className="resize-none h-20"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium flex items-center gap-1">
                  <CalendarDays className="h-4 w-4" /> Data prevista (opcional)
                </label>
                <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1" disabled={saving}>
                  {saving ? 'Salvando...' : 'Adicionar Ação'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Progress bar */}
      {total > 0 && (
        <div className="w-full bg-muted rounded-full h-2">
          <div
            className="bg-green-500 h-2 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Action list */}
      {loading ? (
        <p className="text-sm text-muted-foreground py-2">Carregando ações...</p>
      ) : actions.length === 0 ? (
        <div className="text-center py-6 text-sm text-muted-foreground border border-dashed rounded-lg">
          <ListTodo className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p>Nenhuma ação ainda.</p>
          <p className="text-xs mt-1">Ex: "Guardar R$500/mês", "Pesquisar financiamento", "Quitar cartão X"</p>
        </div>
      ) : (
        <div className="space-y-2">
          {actions.map(action => (
            <div
              key={action.id}
              className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                action.status === 'done'
                  ? 'bg-green-50/50 dark:bg-green-950/20 border-green-200 dark:border-green-800'
                  : action.status === 'skipped'
                  ? 'bg-muted/30 border-muted opacity-60'
                  : 'bg-background border-border hover:bg-muted/30'
              }`}
            >
              {/* Toggle done */}
              <button
                type="button"
                onClick={() => action.status !== 'skipped' && handleStatusToggle(action)}
                className="mt-0.5 focus:outline-none"
                title={action.status === 'done' ? 'Marcar como pendente' : 'Marcar como concluída'}
              >
                {statusIcon(action.status)}
              </button>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className={`text-sm font-medium ${action.status === 'done' ? 'line-through text-muted-foreground' : ''}`}>
                    {action.title}
                  </p>
                  {statusBadge(action.status)}
                </div>
                {action.description && (
                  <p className="text-xs text-muted-foreground mt-0.5">{action.description}</p>
                )}
                {action.dueDate && (
                  <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                    <CalendarDays className="h-3 w-3" />
                    Prazo: {format(parseISO(action.dueDate), 'dd/MM/yyyy', { locale: ptBR })}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-1 shrink-0">
                {action.status === 'pending' && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    title="Pular esta ação"
                    onClick={() => handleSkip(action)}
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  title="Remover ação"
                  onClick={() => setDeleteTarget(action.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover ação?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação será removida permanentemente do planejamento.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
