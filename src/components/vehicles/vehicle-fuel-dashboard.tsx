"use client";

import * as React from 'react';
import { format, parseISO, isValid } from 'date-fns';
import {
  Fuel,
  DollarSign,
  Gauge,
  SlidersHorizontal,
  Coins,
  Droplets,
  Car,
  FileText,
  Wrench,
  Shield,
  Ellipsis,
  PlusCircle,
  Edit,
  Trash2,
  Sparkles,
  Route,
  MapPin,
} from 'lucide-react';

import type { Vehicle, VehicleExpense, FuelType } from '@/lib/types';
import { calculateFuelRecords, summarizeFuelRecords, FUEL_CALCULATION_NOTE } from '@/lib/fuel-calculations';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import { VehicleExpenseExportImport } from './vehicle-expense-export-import';
import { cn } from '@/lib/utils';

const otherExpenseTypeDetails: Record<string, { label: string; icon: React.ElementType; badgeClass: string }> = {
  maintenance: {
    label: 'Manutenção',
    icon: Wrench,
    badgeClass: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  },
  documents: {
    label: 'Documentação',
    icon: FileText,
    badgeClass: 'border-sky-500/30 bg-sky-500/15 text-sky-300',
  },
  insurance: {
    label: 'Seguro',
    icon: Shield,
    badgeClass: 'border-purple-500/30 bg-purple-500/15 text-purple-300',
  },
  other: {
    label: 'Outro',
    icon: Ellipsis,
    badgeClass: 'border-slate-500/30 bg-slate-500/15 text-slate-300',
  },
};

const fuelTypeLabels: Record<FuelType, { label: string; badgeClass: string }> = {
  alcohol: { label: 'Álcool', badgeClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' },
  common_gasoline: { label: 'G. Comum', badgeClass: 'border-sky-500/30 bg-sky-500/10 text-sky-300' },
  additive_gasoline: { label: 'G. Aditivada', badgeClass: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300' },
  premium_gasoline: { label: 'G. Premium', badgeClass: 'border-purple-500/30 bg-purple-500/10 text-purple-300' },
};

interface VehicleFuelDashboardProps {
  vehicle: Vehicle;
  expenses: VehicleExpense[];
  allVehicles: Vehicle[];
  onOpenForm: (expense: VehicleExpense | null) => void;
  onDeleteExpense: (id: string) => void;
  onAddExpense?: (expenseData: Omit<VehicleExpense, 'id'>) => Promise<boolean>;
}

export function VehicleFuelDashboard({
  vehicle,
  expenses,
  onOpenForm,
  onDeleteExpense,
  onAddExpense,
}: VehicleFuelDashboardProps) {
  const [tripDistance, setTripDistance] = React.useState(500);
  const [historyFilter, setHistoryFilter] = React.useState<'all' | 'fuel' | 'other'>('all');

  const records = React.useMemo(() => calculateFuelRecords(expenses, vehicle.id), [expenses, vehicle.id]);
  const fuelData = React.useMemo(() => [...records].reverse(), [records]);
  const otherExpenses = React.useMemo(
    () => expenses.filter(e => e.vehicleId === vehicle.id && e.expenseType !== 'fuel'),
    [expenses, vehicle.id]
  );
  const averages = React.useMemo(() => summarizeFuelRecords(records), [records]);

  const tripCost =
    Number.isFinite(tripDistance) && tripDistance > 0 && averages.avgCostPerKm !== null
      ? tripDistance * averages.avgCostPerKm
      : null;

  const tripLiters =
    Number.isFinite(tripDistance) && tripDistance > 0 && averages.avgKmPerLiter && averages.avgKmPerLiter > 0
      ? tripDistance / averages.avgKmPerLiter
      : null;

  const metricRows = [
    {
      label: 'Total Litros',
      value: `${averages.totalLiters.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} L`,
      icon: Droplets,
      border: 'border-cyan-500/25 hover:border-cyan-400/50',
      iconBg: 'bg-cyan-500/15 text-cyan-400',
      valueColor: 'text-cyan-300',
    },
    {
      label: 'Custo Total',
      value: `R$ ${averages.totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: DollarSign,
      border: 'border-emerald-500/25 hover:border-emerald-400/50',
      iconBg: 'bg-emerald-500/15 text-emerald-400',
      valueColor: 'text-emerald-300',
    },
    {
      label: 'Custo / Litro',
      value: averages.avgCostPerLiter !== null ? averages.avgCostPerLiter.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 3 }) : '—',
      icon: Fuel,
      border: 'border-rose-500/25 hover:border-rose-400/50',
      iconBg: 'bg-rose-500/15 text-rose-400',
      valueColor: 'text-rose-300',
    },
    {
      label: 'Km / Litro (média geral)',
      value: averages.avgKmPerLiter !== null ? `${averages.avgKmPerLiter.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} km/L` : '—',
      icon: Gauge,
      border: 'border-purple-500/25 hover:border-purple-400/50',
      iconBg: 'bg-purple-500/15 text-purple-400',
      valueColor: 'text-purple-300',
    },
    {
      label: 'Custo / Km (média geral)',
      value: averages.avgCostPerKm !== null ? `R$ ${averages.avgCostPerKm.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 })}` : '—',
      icon: Car,
      border: 'border-amber-500/25 hover:border-amber-400/50',
      iconBg: 'bg-amber-500/15 text-amber-400',
      valueColor: 'text-amber-300',
    },
  ];

  const showFuelRows = historyFilter === 'all' || historyFilter === 'fuel';
  const showOtherRows = historyFilter === 'all' || historyFilter === 'other';
  const visibleCount = (showFuelRows ? fuelData.length : 0) + (showOtherRows ? otherExpenses.length : 0);

  return (
    <div className="space-y-6">
      {/* Cards Médias (Combustível) e Simulador de Viagem no padrão Neon Glass */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card Médias (Combustível) */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#07131D]/95 via-[#050D15]/90 to-[#02060A]/95 p-5 sm:p-6 shadow-[0_14px_45px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-all duration-300 hover:border-cyan-500/30">
          <div className="pointer-events-none absolute -top-20 -right-20 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]">
                <SlidersHorizontal className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-headline text-lg font-bold text-white tracking-tight">
                  Médias (Combustível)
                </h3>
                <p className="text-[11px] font-semibold text-cyan-400/90">
                  {averages.validIntervalCount} trecho(s) válido(s) analisados
                </p>
              </div>
            </div>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              Eficiência
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed mb-4 rounded-2xl border border-white/5 bg-slate-950/50 p-3">
            {FUEL_CALCULATION_NOTE}
          </p>

          <div className="space-y-2.5">
            {metricRows.map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.label}
                  className={cn(
                    "flex items-center justify-between rounded-2xl border bg-slate-950/60 px-3.5 py-2.5 transition-all duration-200 hover:bg-slate-900/80 hover:translate-x-0.5",
                    metric.border
                  )}
                >
                  <span className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-200">
                    <span className={cn("p-1.5 rounded-xl", metric.iconBg)}>
                      <Icon className="h-4 w-4" />
                    </span>
                    {metric.label}
                  </span>
                  <span className={cn("font-bold text-sm sm:text-base tabular-nums", metric.valueColor)}>
                    {metric.value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card Simulador de Viagem */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#07131D]/95 via-[#050D15]/90 to-[#02060A]/95 p-5 sm:p-6 shadow-[0_14px_45px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-all duration-300 hover:border-emerald-500/30 flex flex-col justify-between">
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl" />

          <div>
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.25)]">
                  <Route className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-headline text-lg font-bold text-white tracking-tight">
                    Simulador de Viagem
                  </h3>
                  <p className="text-[11px] font-semibold text-emerald-400/90">
                    Cálculo instantâneo com base no histórico real
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Simulação
              </span>
            </div>

            <div className="space-y-3 mb-5">
              <label
                htmlFor="trip-distance"
                className="text-xs font-semibold flex items-center gap-2 text-slate-300"
              >
                <Gauge size={15} className="text-purple-400" />
                Distância da Viagem (Km)
              </label>
              <Input
                id="trip-distance"
                type="number"
                min="0"
                value={tripDistance}
                onChange={(e) => setTripDistance(Number(e.target.value))}
                placeholder="ex: 500"
                className="h-11 rounded-2xl border-white/15 bg-slate-950/75 text-white text-base font-bold placeholder:text-slate-500 focus:border-emerald-500/60 focus:ring-emerald-500/20"
              />
              {/* Atalhos rápidos de distância */}
              <div className="flex flex-wrap gap-2 pt-1">
                {[100, 250, 500, 1000].map((km) => (
                  <button
                    key={km}
                    type="button"
                    onClick={() => setTripDistance(km)}
                    className={cn(
                      "rounded-xl px-3 py-1 text-xs font-semibold border transition-all cursor-pointer",
                      tripDistance === km
                        ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.25)]"
                        : "border-white/10 bg-slate-950/60 text-slate-400 hover:text-white hover:border-white/20"
                    )}
                  >
                    {km.toLocaleString('pt-BR')} km
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Resultado Neon Glass */}
          <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-slate-950/80 p-5 shadow-[0_0_25px_rgba(16,185,129,0.12)]">
            <div className="flex items-center justify-between gap-2 mb-1">
              <p className="text-xs font-semibold flex items-center gap-2 text-emerald-300 uppercase tracking-wider">
                <Coins size={15} className="text-emerald-400" />
                Custo Estimado da Viagem
              </p>
              <Sparkles className="h-4 w-4 text-emerald-400/80" />
            </div>
            <p className="text-xs text-slate-300 mb-3">
              Estimativa pelo custo médio por km dos trechos válidos.
            </p>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <p className="text-3xl sm:text-4xl font-black font-headline text-white tabular-nums tracking-tight">
                {tripCost !== null && Number.isFinite(tripCost)
                  ? `R$ ${tripCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  : 'Dados insuficientes'}
              </p>
              {tripLiters !== null && Number.isFinite(tripLiters) && (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-300">
                  <Droplets className="h-3.5 w-3.5" />
                  ~{tripLiters.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} L estimados
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Histórico de Despesas */}
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#07131D]/95 via-[#050D15]/90 to-[#02060A]/95 p-4 sm:p-6 shadow-[0_14px_45px_rgba(0,0,0,0.6)] backdrop-blur-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-xl sm:text-2xl font-headline font-bold text-white tracking-tight">
              Histórico de Despesas
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {visibleCount} registro(s) exibido(s) · Acompanhe consumo, postos e custos por trecho
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filtro rápido de tipo */}
            <div className="flex items-center gap-1 rounded-2xl bg-slate-950/75 p-1 border border-white/10">
              {(
                [
                  { id: 'all', label: `Todos (${fuelData.length + otherExpenses.length})` },
                  { id: 'fuel', label: `Combustível (${fuelData.length})` },
                  { id: 'other', label: `Outros (${otherExpenses.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHistoryFilter(tab.id)}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                    historyFilter === tab.id
                      ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold shadow-[0_0_12px_rgba(16,185,129,0.4)]"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <VehicleExpenseExportImport
              vehicle={vehicle}
              expenses={expenses}
              onImportSuccess={() => window.location.reload()}
              onAddExpense={
                onAddExpense ||
                (async () => {
                  console.warn('onAddExpense not provided');
                  return false;
                })
              }
            />

            <Button
              onClick={() => onOpenForm(null)}
              className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-[0_0_18px_rgba(16,185,129,0.35)] transition-all hover:scale-[1.02]"
            >
              <PlusCircle className="mr-1.5 h-4 w-4 stroke-[2.5]" />
              Adicionar Despesa
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-950/50">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 bg-slate-900/70 hover:bg-slate-900/70">
                <TableHead className="text-slate-300 font-bold text-xs">Data</TableHead>
                <TableHead className="text-slate-300 font-bold text-xs">Tipo</TableHead>
                <TableHead className="text-slate-300 font-bold text-xs">Combustível</TableHead>
                <TableHead className="text-right text-slate-300 font-bold text-xs">Km Inicial</TableHead>
                <TableHead className="text-right text-slate-300 font-bold text-xs">Km Final</TableHead>
                <TableHead className="text-right text-slate-300 font-bold text-xs">Km Rodados</TableHead>
                <TableHead className="text-right text-slate-300 font-bold text-xs">Litros</TableHead>
                <TableHead className="text-slate-300 font-bold text-xs">Posto / Descrição</TableHead>
                <TableHead className="text-right text-slate-300 font-bold text-xs">Custo Total</TableHead>
                <TableHead className="text-right text-slate-300 font-bold text-xs">R$/Litro</TableHead>
                <TableHead className="text-right text-slate-300 font-bold text-xs">Km/Litro</TableHead>
                <TableHead className="text-right text-slate-300 font-bold text-xs">R$/Km</TableHead>
                <TableHead className="text-center text-slate-300 font-bold text-xs">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleCount === 0 && (
                <TableRow className="border-white/5">
                  <TableCell colSpan={13} className="h-24 text-center text-slate-400">
                    Nenhuma despesa encontrada para este filtro.
                  </TableCell>
                </TableRow>
              )}

              {showFuelRows &&
                fuelData.map((data) => {
                  const fuelMeta = data.originalExpense.fuelType
                    ? fuelTypeLabels[data.originalExpense.fuelType]
                    : null;
                  const aboveAvgKmL =
                    averages.avgKmPerLiter && data.kmPerLiter > 0
                      ? data.kmPerLiter >= averages.avgKmPerLiter
                      : null;

                  return (
                    <TableRow
                      key={data.id}
                      className="border-white/5 hover:bg-white/[0.04] transition-colors"
                    >
                      <TableCell className="text-slate-200 font-medium tabular-nums whitespace-nowrap">
                        {isValid(parseISO(data.date)) ? format(parseISO(data.date), 'dd/MM/yyyy') : 'Data inválida'}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="border-cyan-500/30 bg-cyan-500/15 text-cyan-300 whitespace-nowrap"
                        >
                          <Fuel className="h-3 w-3 mr-1" /> Combustível
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {fuelMeta ? (
                          <Badge variant="outline" className={cn("whitespace-nowrap", fuelMeta.badgeClass)}>
                            {fuelMeta.label}
                          </Badge>
                        ) : (
                          <span className="text-slate-500">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right text-slate-300 tabular-nums">
                        {data.kmInitial ?? '-'}
                      </TableCell>
                      <TableCell className="text-right text-slate-300 tabular-nums">
                        {data.kmFinal ?? '-'}
                      </TableCell>
                      <TableCell className="text-right text-slate-200 font-medium tabular-nums">
                        {data.kmDriven > 0 ? data.kmDriven : '-'}
                      </TableCell>
                      <TableCell className="text-right text-cyan-300 font-medium tabular-nums">
                        {data.liters.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell className="text-slate-300 max-w-[180px] truncate" title={data.originalExpense.station || ''}>
                        {data.originalExpense.station ? (
                          <span className="inline-flex items-center gap-1 text-slate-200">
                            <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                            {data.originalExpense.station}
                          </span>
                        ) : (
                          <span className="text-slate-500">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-bold text-white tabular-nums whitespace-nowrap">
                        R$ {data.totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell className="text-right text-slate-300 tabular-nums whitespace-nowrap">
                        {data.costPerLiter > 0 ? `R$ ${data.costPerLiter.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 })}` : '-'}
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-semibold whitespace-nowrap">
                        {data.kmPerLiter > 0 ? (
                          <span
                            className={cn(
                              aboveAvgKmL === true
                                ? 'text-emerald-400'
                                : aboveAvgKmL === false
                                ? 'text-amber-400'
                                : 'text-slate-200'
                            )}
                          >
                            {data.kmPerLiter.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}
                          </span>
                        ) : (
                          <span className="text-slate-500">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right text-slate-300 tabular-nums whitespace-nowrap">
                        {data.costPerKm > 0 ? `R$ ${data.costPerKm.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 })}` : '-'}
                      </TableCell>
                      <TableCell className="text-center whitespace-nowrap">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onOpenForm(data.originalExpense)}
                          className="mr-1 h-8 w-8 rounded-xl text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/15"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/15"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-3xl border-white/10 bg-[#07131D] text-white">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                              <AlertDialogDescription className="text-slate-400">
                                Tem certeza que deseja excluir esta despesa?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="rounded-xl border-white/10 bg-slate-900 text-slate-300">
                                Cancelar
                              </AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => onDeleteExpense(data.id)}
                                className="rounded-xl bg-destructive hover:bg-destructive/90"
                              >
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  );
                })}

              {showOtherRows &&
                otherExpenses.map((expense) => {
                  const typeInfo =
                    otherExpenseTypeDetails[expense.expenseType] || otherExpenseTypeDetails.other;
                  const TypeIcon = typeInfo.icon;
                  return (
                    <TableRow
                      key={expense.id}
                      className="border-white/5 hover:bg-white/[0.04] transition-colors"
                    >
                      <TableCell className="text-slate-200 font-medium tabular-nums whitespace-nowrap">
                        {format(parseISO(expense.date), 'dd/MM/yyyy')}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn("whitespace-nowrap", typeInfo.badgeClass)}>
                          <TypeIcon className="h-3 w-3 mr-1" />
                          {typeInfo.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-500">-</TableCell>
                      <TableCell colSpan={4} className="text-slate-500 text-right">
                        —
                      </TableCell>
                      <TableCell className="text-slate-200 font-medium">{expense.description}</TableCell>
                      <TableCell className="text-right font-bold text-white tabular-nums whitespace-nowrap">
                        R$ {expense.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell colSpan={3}></TableCell>
                      <TableCell className="text-center whitespace-nowrap">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onOpenForm(expense)}
                          className="mr-1 h-8 w-8 rounded-xl text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/15"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/15"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-3xl border-white/10 bg-[#07131D] text-white">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                              <AlertDialogDescription className="text-slate-400">
                                Tem certeza que deseja excluir esta despesa de '{expense.description}'?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="rounded-xl border-white/10 bg-slate-900 text-slate-300">
                                Cancelar
                              </AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => onDeleteExpense(expense.id)}
                                className="rounded-xl bg-destructive hover:bg-destructive/90"
                              >
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
