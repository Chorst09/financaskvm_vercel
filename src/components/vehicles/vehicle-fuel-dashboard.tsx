
"use client";

import * as React from 'react';
import { format, parseISO, isValid } from 'date-fns';
import {
  Fuel, DollarSign, Gauge, SlidersHorizontal, Coins, Droplets, Car, FileText, Wrench, Shield, Ellipsis, PlusCircle, Edit, Trash2
} from 'lucide-react';

import type { Vehicle, VehicleExpense, FuelType } from '@/lib/types';
import { calculateFuelRecords, summarizeFuelRecords, FUEL_CALCULATION_NOTE } from '@/lib/fuel-calculations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { ChartPanel3D } from '@/components/ui/chart-panel-3d';
import { VehicleExpenseExportImport } from './vehicle-expense-export-import';

const otherExpenseTypeDetails: Record<string, { label: string; icon: React.ElementType }> = {
    maintenance: { label: 'Manutenção', icon: Wrench },
    documents: { label: 'Documentação', icon: FileText },
    insurance: { label: 'Seguro', icon: Shield },
    other: { label: 'Outro', icon: Ellipsis },
};

const fuelTypeLabels: Record<FuelType, string> = {
  alcohol: 'Álcool',
  common_gasoline: 'G. Comum',
  additive_gasoline: 'G. Aditivada',
  premium_gasoline: 'G. Premium',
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

  const records = React.useMemo(() => calculateFuelRecords(expenses, vehicle.id), [expenses, vehicle.id]);
  const fuelData = React.useMemo(() => [...records].reverse(), [records]);
  const otherExpenses = React.useMemo(() => expenses.filter(e => e.vehicleId === vehicle.id && e.expenseType !== 'fuel'), [expenses, vehicle.id]);
  const averages = React.useMemo(() => summarizeFuelRecords(records), [records]);
  const tripCost = Number.isFinite(tripDistance) && tripDistance > 0 && averages.avgCostPerKm !== null
    ? tripDistance * averages.avgCostPerKm : null;

  const costByType = expenses.filter(expense => expense.vehicleId === vehicle.id).reduce<Record<string, number>>((totals, expense) => {
    const name = expense.expenseType === 'fuel' ? 'Combustível' : otherExpenseTypeDetails[expense.expenseType]?.label || 'Outros';
    totals[name] = (totals[name] || 0) + Math.abs(expense.amount);
    return totals;
  }, {});

  return (
    <div className="space-y-6">
      <ChartPanel3D title="Distribuição dos gastos do veículo" description="Todos os lançamentos deste veículo, agrupados por tipo de despesa." defaultView="pie" data={Object.entries(costByType).map(([name, value]) => ({ name, value }))} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900 text-foreground dark:text-white border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="font-headline text-lg flex items-center gap-2 text-slate-900 dark:text-white">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <SlidersHorizontal className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              Médias (Combustível)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{FUEL_CALCULATION_NOTE}</p>
            <p className="text-sm text-muted-foreground">{averages.validIntervalCount} trecho(s) válido(s) para as médias de consumo e custo/km.</p>
            <div className="flex justify-between items-center p-3 bg-white/60 dark:bg-white/5 rounded-lg border border-blue-200 dark:border-slate-600">
              <span className="flex items-center gap-2 text-slate-800 dark:text-slate-300">
                <Droplets size={16} className="text-blue-600 dark:text-blue-400"/>
                Total Litros
              </span>
              <span className="font-semibold text-slate-900 dark:text-white">{averages.totalLiters.toFixed(3)} L</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-white/60 dark:bg-white/5 rounded-lg border border-green-200 dark:border-slate-600">
              <span className="flex items-center gap-2 text-slate-800 dark:text-slate-300">
                <DollarSign size={16} className="text-green-600 dark:text-green-400"/>
                Custo Total
              </span>
              <span className="font-semibold text-slate-900 dark:text-white">R$ {averages.totalCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-white/60 dark:bg-white/5 rounded-lg border border-red-200 dark:border-slate-600">
              <span className="flex items-center gap-2 text-slate-800 dark:text-slate-300">
                <Fuel size={16} className="text-red-600 dark:text-red-400"/>
                Custo/Litro
              </span>
              <span className="font-semibold text-slate-900 dark:text-white">R$ {averages.avgCostPerLiter?.toFixed(3) ?? '—'}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-white/60 dark:bg-white/5 rounded-lg border border-purple-200 dark:border-slate-600">
              <span className="flex items-center gap-2 text-slate-800 dark:text-slate-300">
                <Gauge size={16} className="text-purple-600 dark:text-purple-400"/>
                Km/Litro (estimativa geral)
              </span>
              <span className="font-semibold text-slate-900 dark:text-white">{averages.avgKmPerLiter?.toFixed(2) ?? '—'}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-white/60 dark:bg-white/5 rounded-lg border border-orange-200 dark:border-slate-600">
              <span className="flex items-center gap-2 text-slate-800 dark:text-slate-300">
                <Car size={16} className="text-orange-600 dark:text-orange-400"/>
                Custo/Km (média geral)
              </span>
              <span className="font-semibold text-slate-900 dark:text-white">R$ {averages.avgCostPerKm?.toFixed(3) ?? '—'}</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900 text-foreground dark:text-white border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="font-headline text-lg dark:text-white flex items-center gap-2 text-slate-900">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Car className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              Simulador de Viagem
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label htmlFor="trip-distance" className="text-sm font-medium flex items-center gap-2 mb-3 text-slate-800 dark:text-slate-300">
                <Gauge size={16} className="text-purple-600 dark:text-purple-400"/>
                Km da Viagem
              </label>
              <Input 
                id="trip-distance" 
                type="number" 
                min="0"
                value={tripDistance} 
                onChange={(e) => setTripDistance(Number(e.target.value))} 
                placeholder="ex: 500" 
                className="bg-white border-blue-300 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 dark:bg-white/5 dark:border-slate-600 dark:text-white dark:placeholder:text-slate-400 dark:focus:bg-white/10"
              />
            </div>
            <div className="p-4 bg-slate-800/50 dark:bg-white/5 rounded-xl border border-slate-700 dark:border-slate-600">
              <p className="text-sm font-medium flex items-center gap-2 mb-2 text-slate-200 dark:text-slate-300">
                <Coins size={16} className="text-green-400 dark:text-green-400"/>
                Custo Estimado da Viagem
              </p>
              <p className="text-xs text-slate-200">Estimativa pelo custo médio por km dos trechos válidos.</p>
              <p className="text-3xl font-bold font-headline text-white dark:text-white">{tripCost !== null && Number.isFinite(tripCost) ? `R$ ${tripCost.toFixed(2)}` : 'Dados insuficientes'}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-headline font-bold text-slate-900 dark:text-white">
              Histórico de Despesas
            </h3>
            <div className="flex gap-2">
                <VehicleExpenseExportImport
                    vehicle={vehicle}
                    expenses={expenses}
                    onImportSuccess={() => window.location.reload()}
                    onAddExpense={onAddExpense || (async () => {
                        console.warn('onAddExpense not provided');
                        return false;
                    })}
                />
                <Button 
                  onClick={() => onOpenForm(null)}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
                >
                    <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Despesa
                </Button>
            </div>
        </div>
        
        <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-slate-900">
            <CardContent className="p-0">
            <Table>
                <TableHeader>
                <TableRow className="border-blue-200 dark:border-slate-700 bg-blue-50 dark:bg-slate-800/50">
                    <TableHead className="text-slate-900 dark:text-slate-300 font-semibold">Data</TableHead>
                    <TableHead className="text-slate-900 dark:text-slate-300 font-semibold">Tipo</TableHead>
                    <TableHead className="text-slate-900 dark:text-slate-300 font-semibold">Combustível</TableHead>
                    <TableHead className="text-right text-slate-900 dark:text-slate-300 font-semibold">Km Inicial</TableHead>
                    <TableHead className="text-right text-slate-900 dark:text-slate-300 font-semibold">Km Final</TableHead>
                    <TableHead className="text-right text-slate-900 dark:text-slate-300 font-semibold">Km Rodados</TableHead>
                    <TableHead className="text-right text-slate-900 dark:text-slate-300 font-semibold">Litros</TableHead>
                    <TableHead className="text-slate-900 dark:text-slate-300 font-semibold">Posto</TableHead>
                    <TableHead className="text-right text-slate-900 dark:text-slate-300 font-semibold">Custo Total</TableHead>
                    <TableHead className="text-right text-slate-900 dark:text-slate-300 font-semibold">R$/Litro</TableHead>
                    <TableHead className="text-right text-slate-900 dark:text-slate-300 font-semibold">Km/Litro</TableHead>
                    <TableHead className="text-right text-slate-900 dark:text-slate-300 font-semibold">R$/Km</TableHead>
                    <TableHead className="text-center text-slate-900 dark:text-slate-300 font-semibold">Ações</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {fuelData.length === 0 && otherExpenses.length === 0 && (
                    <TableRow className="border-blue-200 dark:border-slate-700">
                        <TableCell colSpan={13} className="h-24 text-center text-slate-600 dark:text-slate-300">Nenhuma despesa registrada para este veículo.</TableCell>
                    </TableRow>
                )}
                {fuelData.map((data) => (
                    <TableRow key={data.id} className="border-blue-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-700/50">
                    <TableCell className="text-slate-900 dark:text-white">{isValid(parseISO(data.date)) ? format(parseISO(data.date), 'dd/MM/yyyy') : 'Data inválida'}</TableCell>
                    <TableCell><Badge variant="outline" className="border-blue-300 text-slate-900 dark:border-slate-600 dark:text-slate-300 bg-blue-50 dark:bg-slate-700/50"><Fuel className="h-3 w-3 mr-1" /> Combustível</Badge></TableCell>
                    <TableCell className="text-slate-900 dark:text-white">{data.originalExpense.fuelType ? fuelTypeLabels[data.originalExpense.fuelType] : '-'}</TableCell>
                    <TableCell className="text-right text-slate-900 dark:text-white">{data.kmInitial ?? '-'}</TableCell>
                    <TableCell className="text-right text-slate-900 dark:text-white">{data.kmFinal ?? '-'}</TableCell>
                    <TableCell className="text-right text-slate-900 dark:text-white">{data.kmDriven > 0 ? data.kmDriven : '-'}</TableCell>
                    <TableCell className="text-right text-slate-900 dark:text-white">{data.liters.toFixed(3)}</TableCell>
                    <TableCell className="text-slate-900 dark:text-white">{data.originalExpense.station || '-'}</TableCell>
                    <TableCell className="text-right font-medium text-slate-900 dark:text-white">R$ {data.totalCost.toFixed(2)}</TableCell>
                    <TableCell className="text-right text-slate-900 dark:text-white">{data.costPerLiter > 0 ? `R$ ${data.costPerLiter.toFixed(3)}` : '-'}</TableCell>
                    <TableCell className="text-right text-slate-900 dark:text-white">{data.kmPerLiter > 0 ? data.kmPerLiter.toFixed(2) : '-'}</TableCell>
                    <TableCell className="text-right text-slate-900 dark:text-white">{data.costPerKm > 0 ? `R$ ${data.costPerKm.toFixed(3)}` : '-'}</TableCell>
                    <TableCell className="text-center">
                        <Button variant="ghost" size="icon" onClick={() => onOpenForm(data.originalExpense)} className="mr-1 text-blue-600 dark:text-slate-300 hover:text-blue-700 hover:bg-blue-100 dark:hover:text-white dark:hover:bg-slate-700">
                            <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-red-600 dark:text-red-400 hover:text-red-700 hover:bg-red-100 dark:hover:text-red-300 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                <AlertDialogDescription>Tem certeza que deseja excluir esta despesa?</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => onDeleteExpense(data.id)} className="bg-destructive hover:bg-destructive/90">Excluir</AlertDialogAction>
                            </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </TableCell>
                    </TableRow>
                ))}
                {otherExpenses.map((expense) => {
                    const typeInfo = otherExpenseTypeDetails[expense.expenseType] || otherExpenseTypeDetails.other;
                    return (
                        <TableRow key={expense.id} className="border-blue-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-700/50">
                             <TableCell className="text-slate-900 dark:text-white">{format(parseISO(expense.date), 'dd/MM/yyyy')}</TableCell>
                             <TableCell>
                                <Badge variant="secondary" className="bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600"><typeInfo.icon className="h-3 w-3 mr-1" />{typeInfo.label}</Badge>
                             </TableCell>
                             <TableCell className="text-slate-900 dark:text-white">-</TableCell>
                             <TableCell colSpan={5} className="text-slate-800 dark:text-slate-300">{expense.description}</TableCell>
                             <TableCell className="text-right font-medium text-slate-900 dark:text-white">R$ {expense.amount.toFixed(2)}</TableCell>
                             <TableCell colSpan={3}></TableCell>
                             <TableCell className="text-center">
                                <Button variant="ghost" size="icon" onClick={() => onOpenForm(expense)} className="mr-1 text-blue-600 dark:text-slate-300 hover:text-blue-700 hover:bg-blue-100 dark:hover:text-white dark:hover:bg-slate-700">
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" className="text-red-600 dark:text-red-400 hover:text-red-700 hover:bg-red-100 dark:hover:text-red-300 dark:hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                        <AlertDialogDescription>Tem certeza que deseja excluir esta despesa de '{expense.description}'?</AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => onDeleteExpense(expense.id)} className="bg-destructive hover:bg-destructive/90">Excluir</AlertDialogAction>
                                    </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </TableCell>
                        </TableRow>
                    )
                })}
                </TableBody>
            </Table>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
