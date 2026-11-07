"use client";

import { ChartPanel3D } from "@/components/ui/chart-panel-3d";

import * as React from 'react';
import { format, parseISO, getYear } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Car, Fuel, Wrench, FileText, Shield, DollarSign,
  PlusCircle, Trash2, CheckCircle2, Circle, TrendingUp, CalendarDays, BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import type { VehicleExpenseDB } from '@/hooks/useVehicleExpensesDB';
import type { Vehicle } from '@/hooks/useVehiclesBackend';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface VehicleFixedCost {
  id: string;
  vehicleId: string;
  costType: 'ipva' | 'licensing' | 'financing' | 'insurance_annual' | 'other';
  description: string;
  amount: number;
  referenceYear?: number | null;
  month?: string | null;
  dueDate?: string | null;
  paid: boolean;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const COST_TYPE_CONFIG: Record<VehicleFixedCost['costType'], { label: string; icon: React.ReactNode; color: string }> = {
  ipva:              { label: 'IPVA',           icon: <FileText className="h-4 w-4" />,  color: 'text-orange-600' },
  licensing:         { label: 'Licenciamento',  icon: <Car className="h-4 w-4" />,       color: 'text-blue-600' },
  financing:         { label: 'Financiamento',  icon: <DollarSign className="h-4 w-4" />, color: 'text-purple-600' },
  insurance_annual:  { label: 'Seguro Anual',   icon: <Shield className="h-4 w-4" />,    color: 'text-green-600' },
  other:             { label: 'Outros',          icon: <TrendingUp className="h-4 w-4" />, color: 'text-slate-600' },
};

// ─── Props ────────────────────────────────────────────────────────────────────
interface Props {
  vehicle: Vehicle;
  expenses: VehicleExpenseDB[];
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
function useVehicleFixedCosts(vehicleId: string) {
  const [costs, setCosts] = React.useState<VehicleFixedCost[]>([]);
  const [loading, setLoading] = React.useState(true);
  const { toast } = useToast();

  const fetch_ = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/vehicle-fixed-costs?vehicleId=${vehicleId}`);
      if (res.ok) setCosts(await res.json());
    } catch { /* silent */ } finally {
      setLoading(false);
    }
  }, [vehicleId]);

  React.useEffect(() => { fetch_(); }, [fetch_]);

  const add = async (data: Omit<VehicleFixedCost, 'id' | 'createdAt' | 'updatedAt'>) => {
    const res = await fetch('/api/vehicle-fixed-costs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const created = await res.json();
      setCosts(prev => [created, ...prev]);
      toast({ title: 'Custo adicionado!' });
      return true;
    }
    toast({ variant: 'destructive', title: 'Erro ao salvar custo' });
    return false;
  };

  const togglePaid = async (id: string, paid: boolean) => {
    const res = await fetch(`/api/vehicle-fixed-costs/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paid }),
    });
    if (res.ok) {
      const updated = await res.json();
      setCosts(prev => prev.map(c => c.id === id ? updated : c));
    }
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/vehicle-fixed-costs/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setCosts(prev => prev.filter(c => c.id !== id));
      toast({ title: 'Custo removido' });
    }
  };

  return { costs, loading, add, togglePaid, remove };
}

// ─── Add Cost Dialog ─────────────────────────────────────────────────────────
function AddCostDialog({ vehicleId, onAdd }: { vehicleId: string; onAdd: (d: any) => Promise<boolean> }) {
  const [open, setOpen] = React.useState(false);
  const [costType, setCostType] = React.useState<VehicleFixedCost['costType']>('ipva');
  const [description, setDescription] = React.useState('');
  const [amount, setAmount] = React.useState('');
  const [referenceYear, setReferenceYear] = React.useState(String(new Date().getFullYear()));
  const [month, setMonth] = React.useState('');
  const [dueDate, setDueDate] = React.useState('');
  const [notes, setNotes] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const reset = () => {
    setCostType('ipva'); setDescription(''); setAmount('');
    setReferenceYear(String(new Date().getFullYear())); setMonth('');
    setDueDate(''); setNotes('');
  };

  // Auto-fill description when costType changes
  React.useEffect(() => {
    const defaults: Record<string, string> = {
      ipva: `IPVA ${new Date().getFullYear()}`,
      licensing: `Licenciamento ${new Date().getFullYear()}`,
      financing: 'Parcela Financiamento',
      insurance_annual: `Seguro Anual ${new Date().getFullYear()}`,
      other: '',
    };
    setDescription(defaults[costType] || '');
  }, [costType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;
    setSaving(true);
    const ok = await onAdd({
      vehicleId,
      costType,
      description: description || COST_TYPE_CONFIG[costType].label,
      amount: parseFloat(amount),
      referenceYear: referenceYear ? parseInt(referenceYear) : null,
      month: month || null,
      dueDate: dueDate ? new Date(dueDate + 'T12:00:00').toISOString() : null,
      paid: false,
      notes: notes || null,
    });
    setSaving(false);
    if (ok) { reset(); setOpen(false); }
  };

  const showYear = ['ipva', 'licensing', 'insurance_annual'].includes(costType);
  const showMonth = costType === 'financing';

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><PlusCircle className="h-4 w-4 mr-2" /> Lançar Custo</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Lançar Custo do Veículo</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1">
            <Label>Tipo de Custo</Label>
            <Select value={costType} onValueChange={v => setCostType(v as VehicleFixedCost['costType'])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(COST_TYPE_CONFIG).map(([val, cfg]) => (
                  <SelectItem key={val} value={val}>
                    <span className="flex items-center gap-2">{cfg.icon} {cfg.label}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label>Descrição</Label>
            <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Ex: IPVA 2026, Parcela 01/48..." />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Valor (R$) *</Label>
              <Input type="number" step="0.01" min="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0,00" required />
            </div>
            {showYear && (
              <div className="space-y-1">
                <Label>Ano de Referência</Label>
                <Input type="number" min="2000" max="2100" value={referenceYear} onChange={e => setReferenceYear(e.target.value)} />
              </div>
            )}
            {showMonth && (
              <div className="space-y-1">
                <Label>Mês de Referência</Label>
                <Input type="month" value={month} onChange={e => setMonth(e.target.value)} />
              </div>
            )}
          </div>

          <div className="space-y-1">
            <Label className="flex items-center gap-1"><CalendarDays className="h-4 w-4" /> Vencimento (opcional)</Label>
            <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          </div>

          <div className="space-y-1">
            <Label>Observações (opcional)</Label>
            <Textarea className="resize-none h-16" value={notes} onChange={e => setNotes(e.target.value)} />
          </div>

          <div className="flex gap-2 pt-1">
            <Button type="submit" className="flex-1" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>
            <Button type="button" variant="outline" onClick={() => { reset(); setOpen(false); }}>Cancelar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function VehicleCostDashboard({ vehicle, expenses }: Props) {
  const { costs, loading, add, togglePaid, remove } = useVehicleFixedCosts(vehicle.id);
  const [deleteTarget, setDeleteTarget] = React.useState<string | null>(null);
  const [selectedYear, setSelectedYear] = React.useState(new Date().getFullYear());

  // ── Compute fuel & maintenance from existing expenses ─────────────────────
  const yearExpenses = React.useMemo(() => {
    return expenses.filter(e => {
      try { return getYear(parseISO(e.date)) === selectedYear; } catch { return false; }
    });
  }, [expenses, selectedYear]);

  const fuelTotal = React.useMemo(
    () => yearExpenses.filter(e => e.expenseType === 'fuel').reduce((s, e) => s + e.amount, 0),
    [yearExpenses]
  );

  const maintenanceTotal = React.useMemo(
    () => yearExpenses.filter(e => e.expenseType === 'maintenance').reduce((s, e) => s + e.amount, 0),
    [yearExpenses]
  );

  // ── Compute fixed costs for selected year ─────────────────────────────────
  const yearCosts = React.useMemo(() => {
    return costs.filter(c => {
      if (c.referenceYear) return c.referenceYear === selectedYear;
      if (c.month) return c.month.startsWith(String(selectedYear));
      if (c.createdAt) {
        try { return getYear(parseISO(c.createdAt)) === selectedYear; } catch { return false; }
      }
      return false;
    });
  }, [costs, selectedYear]);

  const ipvaTotal    = yearCosts.filter(c => c.costType === 'ipva').reduce((s, c) => s + c.amount, 0);
  const licTotal     = yearCosts.filter(c => c.costType === 'licensing').reduce((s, c) => s + c.amount, 0);
  const finTotal     = yearCosts.filter(c => c.costType === 'financing').reduce((s, c) => s + c.amount, 0);
  const insTotal     = yearCosts.filter(c => c.costType === 'insurance_annual').reduce((s, c) => s + c.amount, 0);
  const otherFixed   = yearCosts.filter(c => c.costType === 'other').reduce((s, c) => s + c.amount, 0);

  const totalAnnual = fuelTotal + maintenanceTotal + ipvaTotal + licTotal + finTotal + insTotal + otherFixed;
  const totalMonthly = totalAnnual / 12;

  // All-time costs for the list
  const allCostsSorted = [...costs].sort((a, b) => {
    const ya = a.referenceYear ?? 0;
    const yb = b.referenceYear ?? 0;
    return yb - ya || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const fmt = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 pt-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
            <BarChart3 className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">Custo Total do Veículo</h3>
            <p className="text-sm text-muted-foreground">Combustível e manutenções dos lançamentos + custos fixos cadastrados</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={String(selectedYear)} onValueChange={v => setSelectedYear(Number(v))}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              {years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
            </SelectContent>
          </Select>
          <AddCostDialog vehicleId={vehicle.id} onAdd={add} />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2 mb-1 text-blue-600">
              <BarChart3 className="h-4 w-4" /><span className="text-xs font-medium">Total Anual</span>
            </div>
            <p className="text-2xl font-bold">{fmt(totalAnnual)}</p>
            <p className="text-xs text-muted-foreground mt-1">{selectedYear}</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 dark:border-green-800">
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2 mb-1 text-green-600">
              <TrendingUp className="h-4 w-4" /><span className="text-xs font-medium">Custo Mensal Médio</span>
            </div>
            <p className="text-2xl font-bold">{fmt(totalMonthly)}</p>
            <p className="text-xs text-muted-foreground mt-1">÷ 12 meses</p>
          </CardContent>
        </Card>

        <Card className="border-orange-200 dark:border-orange-800">
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2 mb-1 text-orange-600">
              <Fuel className="h-4 w-4" /><span className="text-xs font-medium">Combustível</span>
            </div>
            <p className="text-2xl font-bold">{fmt(fuelTotal)}</p>
            <p className="text-xs text-muted-foreground mt-1">Dos lançamentos</p>
          </CardContent>
        </Card>

        <Card className="border-red-200 dark:border-red-800">
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2 mb-1 text-red-600">
              <Wrench className="h-4 w-4" /><span className="text-xs font-medium">Manutenções</span>
            </div>
            <p className="text-2xl font-bold">{fmt(maintenanceTotal)}</p>
            <p className="text-xs text-muted-foreground mt-1">Dos lançamentos</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <ChartPanel3D title={`Composição dos custos · ${selectedYear}`} description="Combustível, manutenção e custos fixos do ano selecionado." defaultView="pie" data={[
          { name: 'Combustível', value: fuelTotal }, { name: 'Manutenções', value: maintenanceTotal },
          { name: 'IPVA', value: ipvaTotal }, { name: 'Licenciamento', value: licTotal },
          { name: 'Financiamento', value: finTotal }, { name: 'Seguro', value: insTotal }, { name: 'Outros', value: otherFixed },
        ]} />
        <ChartPanel3D title="Situação dos custos fixos" description={`Valores cadastrados para ${selectedYear}, separados entre pagos e pendentes. Combustível e manutenção ficam na composição ao lado.`} data={[
          { name: 'Pagos', value: yearCosts.filter(cost => cost.paid).reduce((sum, cost) => sum + cost.amount, 0), color: '#14b8a6' },
          { name: 'Pendentes', value: yearCosts.filter(cost => !cost.paid).reduce((sum, cost) => sum + cost.amount, 0), color: '#f59e0b' },
        ]} />
      </div>

      {/* Breakdown Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Breakdown por Categoria — {selectedYear}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[
              { label: 'Combustível', icon: <Fuel className="h-4 w-4 text-orange-500" />, value: fuelTotal, note: 'lançamentos' },
              { label: 'Manutenções', icon: <Wrench className="h-4 w-4 text-red-500" />, value: maintenanceTotal, note: 'lançamentos' },
              { label: 'IPVA', icon: <FileText className="h-4 w-4 text-orange-600" />, value: ipvaTotal, note: 'custos fixos' },
              { label: 'Licenciamento', icon: <Car className="h-4 w-4 text-blue-600" />, value: licTotal, note: 'custos fixos' },
              { label: 'Financiamento', icon: <DollarSign className="h-4 w-4 text-purple-600" />, value: finTotal, note: 'custos fixos' },
              { label: 'Seguro Anual', icon: <Shield className="h-4 w-4 text-green-600" />, value: insTotal, note: 'custos fixos' },
              { label: 'Outros', icon: <TrendingUp className="h-4 w-4 text-slate-500" />, value: otherFixed, note: 'custos fixos' },
            ].map(row => (
              <div key={row.label} className="flex items-center gap-3 py-2 border-b last:border-0">
                <span className="shrink-0">{row.icon}</span>
                <span className="flex-1 text-sm font-medium">{row.label}</span>
                <Badge variant="secondary" className="text-xs">{row.note}</Badge>
                <span className={`text-sm font-semibold w-32 text-right ${row.value === 0 ? 'text-muted-foreground' : ''}`}>
                  {fmt(row.value)}
                </span>
                <span className="text-xs text-muted-foreground w-12 text-right">
                  {totalAnnual > 0 ? `${((row.value / totalAnnual) * 100).toFixed(0)}%` : '—'}
                </span>
              </div>
            ))}
            <div className="flex items-center gap-3 py-2 pt-3 font-bold">
              <span className="flex-1 text-sm">Total</span>
              <span className="text-sm w-32 text-right">{fmt(totalAnnual)}</span>
              <span className="w-12" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fixed Costs List */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Custos Fixos Lançados</CardTitle>
            <span className="text-xs text-muted-foreground">{allCostsSorted.length} registros</span>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground py-4 text-center">Carregando...</p>
          ) : allCostsSorted.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <DollarSign className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Nenhum custo fixo lançado ainda.</p>
              <p className="text-xs mt-1">Use "Lançar Custo" para adicionar IPVA, licenciamento, financiamento, etc.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {allCostsSorted.map(cost => {
                const cfg = COST_TYPE_CONFIG[cost.costType];
                return (
                  <div key={cost.id} className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${cost.paid ? 'bg-green-50/50 dark:bg-green-950/20 border-green-200 dark:border-green-800' : 'bg-background border-border hover:bg-muted/30'}`}>
                    {/* Toggle paid */}
                    <button
                      type="button"
                      className="shrink-0 focus:outline-none"
                      title={cost.paid ? 'Marcar como não pago' : 'Marcar como pago'}
                      onClick={() => togglePaid(cost.id, !cost.paid)}
                    >
                      {cost.paid
                        ? <CheckCircle2 className="h-5 w-5 text-green-500" />
                        : <Circle className="h-5 w-5 text-muted-foreground" />
                      }
                    </button>

                    {/* Icon */}
                    <span className={cfg.color}>{cfg.icon}</span>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm font-medium truncate ${cost.paid ? 'line-through text-muted-foreground' : ''}`}>
                          {cost.description}
                        </p>
                        <Badge variant="outline" className="text-xs shrink-0">{cfg.label}</Badge>
                        {cost.referenceYear && (
                          <Badge variant="secondary" className="text-xs shrink-0">{cost.referenceYear}</Badge>
                        )}
                        {cost.month && (
                          <Badge variant="secondary" className="text-xs shrink-0">{cost.month}</Badge>
                        )}
                      </div>
                      {cost.dueDate && (
                        <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                          <CalendarDays className="h-3 w-3" />
                          Vence: {format(parseISO(cost.dueDate), 'dd/MM/yyyy', { locale: ptBR })}
                        </p>
                      )}
                      {cost.notes && <p className="text-xs text-muted-foreground italic truncate">{cost.notes}</p>}
                    </div>

                    {/* Amount */}
                    <span className={`text-sm font-bold shrink-0 ${cost.paid ? 'text-green-600' : 'text-destructive'}`}>
                      {fmt(cost.amount)}
                    </span>

                    {/* Delete */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteTarget(cost.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover custo?</AlertDialogTitle>
            <AlertDialogDescription>Este registro será removido permanentemente.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => { if (deleteTarget) remove(deleteTarget); setDeleteTarget(null); }}
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
