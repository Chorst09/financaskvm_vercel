
"use client";

import * as React from 'react';
import { useCallback } from 'react';
import { PlusCircle, Car, Edit, Trash2, Fuel, Calculator, BookOpen, History as HistoryIcon, BarChart3 } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { useVehiclesBackend } from '@/hooks/useVehiclesBackend';
import { useVehicleExpensesDB } from '@/hooks/useVehicleExpensesDB';
import { useScheduledMaintenances } from '@/hooks/useScheduledMaintenances';
import type { ScheduledMaintenance } from '@/lib/types';
import type { VehicleExpense } from '@/lib/types';
import type { Vehicle } from '@/hooks/useVehiclesBackend';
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
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { VehicleForm } from '@/components/vehicles/vehicle-form';
import { VehiclePhotoUpload } from '@/components/vehicles/vehicle-photo-upload';
import { VehicleExpenseForm } from '@/components/vehicles/vehicle-expense-form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { VehicleFuelDashboard } from '@/components/vehicles/vehicle-fuel-dashboard';
import { VehicleMaintenanceScheduler } from '@/components/vehicles/vehicle-maintenance-scheduler';
import { VehicleMaintenanceHistory } from '@/components/vehicles/vehicle-maintenance-history';
import { VehicleFuelCharts } from '@/components/vehicles/vehicle-fuel-charts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AddToCalendarCard } from '@/components/vehicles/add-to-calendar-card'; // Import the new component
import { NextMaintenanceCard } from '@/components/vehicles/next-maintenance-card'; // Import the new component
import { NextRevisionCard } from '@/components/vehicles/next-revision-card'; // Import the next revision card
import { VehicleModelImageCarousel } from '@/components/vehicles/vehicle-model-image-carousel';
import { VehicleManualsHub } from '@/components/vehicles/vehicle-manuals-hub';
import { VehicleHistoryCard } from '@/components/vehicles/vehicle-history-card';
import { VehicleCostDashboard } from '@/components/vehicles/vehicle-cost-dashboard';
import { BankLogo } from '@/components/layout/BankLogo';
import { useVehicleHistoryDB } from '@/hooks/useVehicleHistoryDB';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';
import { ShieldCheck, Wrench, Gauge } from 'lucide-react';

export default function VehiclesPage() {
  const router = useRouter();
  const { vehicles, addVehicle, updateVehicle, deleteVehicle: deleteVehicleData, loading: vehiclesLoading } = useVehiclesBackend();
  const { 
    vehicleExpenses,
    getExpensesForVehicle, 
    addVehicleExpense, 
    updateVehicleExpense, 
    deleteVehicleExpense, 
    deleteExpensesForVehicle,
    loading: expensesLoading
  } = useVehicleExpensesDB();
  const {
    getMaintenancesForVehicle,
    addMaintenance,
    updateMaintenance,
    deleteMaintenance,
    deleteAllMaintenancesForVehicle
  } = useScheduledMaintenances();
  const {
    getHistoryForVehicle,
    addVehicleHistory,
    updateVehicleHistory,
    deleteVehicleHistory,
    deleteHistoryForVehicle,
    loading: historyLoading,
  } = useVehicleHistoryDB();

  const { toast } = useToast();

  const [isVehicleFormOpen, setVehicleFormOpen] = React.useState(false);
  const [editingVehicle, setEditingVehicle] = React.useState<Vehicle | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = React.useState<string | null>(null);
  
  const [expenseFormState, setExpenseFormState] = React.useState<{
    isOpen: boolean;
    editingExpense: VehicleExpense | null;
    defaultType: 'fuel' | 'maintenance' | 'documents' | 'insurance' | 'other';
  }>({ isOpen: false, editingExpense: null, defaultType: 'fuel' });

  React.useEffect(() => {
    if (vehicles.length > 0 && !selectedVehicleId) {
      setSelectedVehicleId(vehicles[0].id);
    }
    if (vehicles.length === 0) {
      setSelectedVehicleId(null);
    }
  }, [vehicles, selectedVehicleId]);

  const handleOpenVehicleForm = (vehicle: Vehicle | null) => {
    setEditingVehicle(vehicle);
    setVehicleFormOpen(true);
  };

  const handleVehicleFormSuccess = () => {
    setVehicleFormOpen(false);
    setEditingVehicle(null);
  };
  
  const handleOpenExpenseForm = (expense: VehicleExpense | null, type: 'fuel' | 'maintenance' | 'other' = 'fuel') => {
    setExpenseFormState({ isOpen: true, editingExpense: expense, defaultType: type });
  };
  
  const handleExpenseFormSuccess = () => {
    setExpenseFormState({ isOpen: false, editingExpense: null, defaultType: 'fuel' });
  };
  
  const selectedVehicle = React.useMemo(() => {
    if (!selectedVehicleId) return null;
    return vehicles.find(v => v.id === selectedVehicleId);
  }, [selectedVehicleId, vehicles]);
  
  const expensesForSelectedVehicle = React.useMemo(() => {
      if (!selectedVehicleId) return [];
      return getExpensesForVehicle(selectedVehicleId);
  }, [selectedVehicleId, getExpensesForVehicle]);

  const maintenancesForSelectedVehicle = React.useMemo(() => {
    if (!selectedVehicleId) return [];
    return getMaintenancesForVehicle(selectedVehicleId);
  }, [selectedVehicleId, getMaintenancesForVehicle]);

  const historyForSelectedVehicle = React.useMemo(() => {
    if (!selectedVehicleId) return [];
    return getHistoryForVehicle(selectedVehicleId);
  }, [selectedVehicleId, getHistoryForVehicle]);

  // Find the next scheduled maintenance
  const nextMaintenance = React.useMemo(() => {
    if (!maintenancesForSelectedVehicle || maintenancesForSelectedVehicle.length === 0) return null;

    const futureMaintenances = maintenancesForSelectedVehicle.filter(m => new Date(m.date) >= new Date());

    if (futureMaintenances.length === 0) return null;

    // Sort to find the soonest
    futureMaintenances.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return futureMaintenances[0];
  }, [maintenancesForSelectedVehicle]);

  // Custom function to delete all maintenance expenses for a vehicle
  const deleteAllMaintenanceForVehicle = useCallback(async (vehicleId: string) => {
    const maintenanceExpenses = vehicleExpenses.filter(expense => 
      expense.vehicleId === vehicleId && expense.expenseType === 'maintenance'
    );
    
    for (const expense of maintenanceExpenses) {
      await deleteVehicleExpense(expense.id);
    }
  }, [vehicleExpenses, deleteVehicleExpense]);

  const handleDeleteVehicle = async (id: string) => {
    const vehicleName = vehicles.find(v => v.id === id)?.name || "Veículo";
    try {
      await deleteVehicleData(id);
      toast({ title: "Veículo excluído", description: `O veículo "${vehicleName}" e todos os seus dados foram removidos.`});
    } catch (error) {
      console.error('Erro ao excluir veículo:', error);
      toast({ variant: 'destructive', title: 'Erro', description: 'Não foi possível excluir o veículo.' });
    }
  };

  const allExpensesTotal = vehicleExpenses.reduce((s, e) => s + Math.abs(e.amount), 0);
  const vehicleExpensesTotal = expensesForSelectedVehicle.reduce((s, e) => s + Math.abs(e.amount), 0);

  return (
    <div className="relative min-h-screen w-full bg-[#04080D] text-slate-100 overflow-x-hidden p-3 sm:p-5 lg:p-6 space-y-6 select-none">
      {/* Luzes orgânicas de fundo no canvas com glow neon suave */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-orange-500/10 blur-[140px]" />
      <div className="pointer-events-none fixed bottom-10 right-1/4 w-[450px] h-[450px] rounded-full bg-emerald-500/10 blur-[130px]" />
      <div className="pointer-events-none fixed top-1/2 -right-20 w-[400px] h-[400px] rounded-full bg-cyan-600/10 blur-[140px]" />

       <Dialog open={isVehicleFormOpen} onOpenChange={setVehicleFormOpen}>
        <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto rounded-3xl border-white/10 bg-[#07131D] text-white">
          <DialogHeader>
            <DialogTitle className="font-headline">{editingVehicle ? 'Editar Veículo' : 'Adicionar Novo Veículo'}</DialogTitle>
            <DialogDescription>{editingVehicle ? 'Atualize os detalhes do seu veículo.' : 'Preencha os detalhes do novo veículo.'}</DialogDescription>
          </DialogHeader>
          <VehicleForm
            onSubmitSuccess={handleVehicleFormSuccess}
            initialData={editingVehicle}
            onAddVehicle={addVehicle}
            onUpdateVehicle={updateVehicle}
          />
        </DialogContent>
      </Dialog>
      
      {/* Expense Form Dialog */}
      <Dialog open={expenseFormState.isOpen} onOpenChange={(isOpen) => setExpenseFormState(prev => ({ ...prev, isOpen }))}>
        <DialogContent className="sm:max-w-[480px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle className="font-headline">{expenseFormState.editingExpense ? 'Editar Despesa' : 'Adicionar Nova Despesa'}</DialogTitle>
            </DialogHeader>
            <VehicleExpenseForm
                onSubmitSuccess={handleExpenseFormSuccess}
                initialData={expenseFormState.editingExpense}
                vehicles={vehicles}
                currentVehicleId={selectedVehicleId || ''}
                onAddExpense={addVehicleExpense}
                onUpdateExpense={updateVehicleExpense}
                defaultType={expenseFormState.defaultType}
            />
        </DialogContent>
      </Dialog>
      
      <ZenV2ModuleHeader
        title="Gestão de Veículos"
        subtitle="Controle completo dos seus veículos, abastecimentos, manutenções e custos"
        icon={Car}
        iconColor="emerald"
        badge="Frota & Mobilidade"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={() => router.push('/vehicles/trip-simulator')}
            className="rounded-2xl border-white/10 bg-slate-900/60 backdrop-blur-md text-slate-300 hover:text-white hover:bg-white/10 text-xs font-semibold"
          >
            <Calculator className="mr-2 h-4 w-4 text-emerald-400" />
            Simulador de Viagem
          </Button>
          {vehicles.length > 0 && (
            <Select onValueChange={setSelectedVehicleId} value={selectedVehicleId || ''}>
              <SelectTrigger className="w-full sm:w-[240px] rounded-2xl bg-slate-950/70 border-white/15 text-white shadow-inner text-xs">
                <SelectValue placeholder="Selecione um veículo" />
              </SelectTrigger>
              <SelectContent className="bg-slate-950 border-white/10 text-white">
                {vehicles.map(vehicle => (
                  <SelectItem key={vehicle.id} value={vehicle.id}>
                    <div className="flex items-center gap-2">
                      <BankLogo logoKey={vehicle.logoKey} type="vehicle" className="h-4 w-4" />
                      {vehicle.name} ({vehicle.plate || `${vehicle.brand} ${vehicle.model}`})
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <button
            onClick={() => handleOpenVehicleForm(null)}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all hover:scale-[1.02] cursor-pointer"
          >
            <PlusCircle className="h-4 w-4 stroke-[3]" />
            <span>Novo Veículo</span>
          </button>
        </div>
      </ZenV2ModuleHeader>

      <ZenV2KpiCards
        cards={[
          {
            title: 'Veículos Cadastrados',
            value: vehicles.length.toString(),
            color: 'emerald',
            badge: `${vehicles.length} na garagem`,
            badgePositive: true,
            icon: Car,
            footNote: selectedVehicle ? `Ativo: ${selectedVehicle.name}` : 'Nenhum selecionado',
          },
          {
            title: 'Custo Total da Frota',
            value: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(allExpensesTotal),
            color: 'rose',
            badge: `${vehicleExpenses.length} lançamentos`,
            icon: Fuel,
            footNote: 'Combustível, manutenção e taxas',
          },
          {
            title: selectedVehicle ? `Gastos: ${selectedVehicle.name}` : 'Veículo Selecionado',
            value: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(vehicleExpensesTotal),
            color: 'cyan',
            badge: selectedVehicle?.plate || 'Sem placa',
            badgePositive: true,
            icon: Gauge,
            footNote: 'Gastos acumulados neste veículo',
          },
          {
            title: 'Manutenções Agendadas',
            value: maintenancesForSelectedVehicle.length.toString(),
            color: 'amber',
            badge: nextMaintenance ? 'Revisão pendente' : 'Em dia',
            badgePositive: !nextMaintenance,
            icon: Wrench,
            footNote: nextMaintenance ? `Próxima: ${nextMaintenance.description}` : 'Tudo em dia',
          },
        ]}
      />
      
      {!selectedVehicle ? (
        <div className="text-center py-16 rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.36)] space-y-4">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 rounded-3xl flex items-center justify-center mb-2 shadow-[0_0_25px_rgba(16,185,129,0.2)]">
              <Car className="h-10 w-10 text-emerald-400" />
            </div>
            <div className="space-y-1">
              <h3 className="font-headline text-xl sm:text-2xl font-black text-white">
                {vehicles.length === 0 ? 'Nenhum veículo cadastrado' : 'Selecione um veículo'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                {vehicles.length === 0 
                  ? 'Comece adicionando seu primeiro veículo para gerenciar os gastos de combustível, seguro e manutenção.'
                  : 'Escolha um veículo no seletor acima para ver os detalhes, gráficos e análises.'}
              </p>
            </div>
            {vehicles.length === 0 && (
              <button 
                className="mt-4 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-lg transition-transform hover:scale-105 cursor-pointer inline-flex items-center gap-2" 
                onClick={() => handleOpenVehicleForm(null)}
              >
                  <PlusCircle className="h-4 w-4 stroke-[3]" /> Adicionar Primeiro Veículo
              </button>
            )}
        </div>
      ) : (
        <div>
            <div className="mb-6 rounded-3xl border border-white/10 bg-gradient-to-br from-[#07131D]/90 via-[#0A1A28]/80 to-[#040C14]/95 backdrop-blur-xl p-5 sm:p-6 shadow-[0_12px_35px_rgba(0,0,0,0.5)]">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-4 sm:gap-6">
                      <div className="relative">
                        {selectedVehicle.photoUrl ? (
                          <Image 
                              src={selectedVehicle.photoUrl} 
                              alt={`Foto de ${selectedVehicle.name}`} 
                              width={80} 
                              height={80} 
                              className="rounded-2xl object-cover w-16 h-16 sm:w-20 sm:h-20 border-2 border-white/20 shadow-lg"
                          />
                        ) : (
                          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-emerald-500/20 to-teal-600/30 border border-emerald-500/30 rounded-2xl flex items-center justify-center shadow-lg">
                            <BankLogo logoKey={selectedVehicle.logoKey} type="vehicle" className="h-8 w-8 sm:h-10 sm:w-10 text-emerald-400" />
                          </div>
                        )}
                      </div>
                      <div>
                          <h2 className="text-xl sm:text-2xl font-black font-headline text-white tracking-tight">{selectedVehicle.name}</h2>
                          <p className="text-slate-300 text-xs sm:text-sm">{selectedVehicle.brand} {selectedVehicle.model}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-[11px] font-bold bg-white/10 border border-white/10 px-2.5 py-0.5 rounded-full text-slate-200">Ano: {selectedVehicle.year}</span>
                            {selectedVehicle.plate && (
                              <span className="text-[11px] font-bold bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-emerald-300 font-mono">Placa: {selectedVehicle.plate}</span>
                            )}
                          </div>
                      </div>
                  </div>
                  <div className="flex items-center gap-2">
                      <VehiclePhotoUpload
                        vehicleId={selectedVehicle.id}
                        currentPhotoUrl={selectedVehicle.photoUrl || undefined}
                        currentLogoKey={selectedVehicle.logoKey || undefined}
                        vehicleName={selectedVehicle.name}
                        onPhotoUpdated={(photoUrl) => {
                          updateVehicle(selectedVehicle.id, { ...selectedVehicle, photoUrl });
                        }}
                      />
                      <Button variant="ghost" size="icon" onClick={() => handleOpenVehicleForm(selectedVehicle)} className="text-slate-300 hover:text-white hover:bg-white/10 rounded-xl">
                          <Edit className="h-4 w-4 text-cyan-400" />
                          <span className="sr-only">Editar Veículo</span>
                      </Button>
                      <AlertDialog>
                          <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl">
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Excluir Veículo</span>
                          </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-3xl border-white/10 bg-[#07131D] text-white">
                          <AlertDialogHeader>
                              <AlertDialogTitle className="font-headline text-white">Confirmar Exclusão</AlertDialogTitle>
                              <AlertDialogDescription className="text-slate-400 text-xs">
                              Tem certeza que deseja excluir o veículo "{selectedVehicle.name}"? Todas as despesas associadas a ele também serão removidas. Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                              <AlertDialogCancel className="rounded-xl border-white/10 bg-slate-900 text-slate-300">Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteVehicle(selectedVehicle.id)} className="rounded-xl bg-destructive hover:bg-destructive/90 text-white font-bold">Excluir</AlertDialogAction>
                          </AlertDialogFooter>
                          </AlertDialogContent>
                      </AlertDialog>
                  </div>
                </div>
            </div>

            {/* Alertas + imagens em transição por modelo */}
            <div className="w-full grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 mb-6">
              <div className="xl:col-span-4 space-y-4 sm:space-y-6">
                <NextMaintenanceCard nextMaintenance={nextMaintenance} />
                <NextRevisionCard vehicle={selectedVehicle} expenses={expensesForSelectedVehicle} />
                <AddToCalendarCard nextMaintenance={nextMaintenance} />
              </div>
              <div className="xl:col-span-8">
                <VehicleModelImageCarousel vehicle={selectedVehicle} />
              </div>
            </div>

            <Tabs defaultValue="dashboard" className="w-full space-y-6">
                <TabsList className="flex flex-wrap lg:grid lg:grid-cols-6 w-full h-auto gap-1.5 bg-slate-950/75 backdrop-blur-xl p-1.5 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.45)] border border-white/10">
                    <TabsTrigger value="dashboard" className="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-teal-600 data-[state=active]:text-slate-950 data-[state=active]:font-bold data-[state=active]:shadow-[0_0_18px_rgba(16,185,129,0.4)]">
                      <Fuel className="h-4 w-4 mr-2 shrink-0" />
                      Abastecimentos
                    </TabsTrigger>
                    <TabsTrigger value="maintenanceControl" className="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-blue-600 data-[state=active]:text-slate-950 data-[state=active]:font-bold data-[state=active]:shadow-[0_0_18px_rgba(6,182,212,0.4)]">
                      <Car className="h-4 w-4 mr-2 shrink-0" />
                      Manutenções
                    </TabsTrigger>
                    <TabsTrigger value="maintenanceSchedule" className="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-500 data-[state=active]:to-orange-600 data-[state=active]:text-slate-950 data-[state=active]:font-bold data-[state=active]:shadow-[0_0_18px_rgba(245,158,11,0.4)]">
                      <PlusCircle className="h-4 w-4 mr-2 shrink-0" />
                      Agendar
                    </TabsTrigger>
                    <TabsTrigger value="manuals" className="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:font-bold data-[state=active]:shadow-[0_0_18px_rgba(168,85,247,0.4)]">
                      <BookOpen className="h-4 w-4 mr-2 shrink-0" />
                      Manual
                    </TabsTrigger>
                    <TabsTrigger value="history" className="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-sky-500 data-[state=active]:to-indigo-500 data-[state=active]:text-slate-950 data-[state=active]:font-bold data-[state=active]:shadow-[0_0_18px_rgba(14,165,233,0.4)]">
                      <HistoryIcon className="h-4 w-4 mr-2 shrink-0" />
                      Histórico
                    </TabsTrigger>
                    <TabsTrigger value="costs" className="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-500 data-[state=active]:to-pink-600 data-[state=active]:text-white data-[state=active]:font-bold data-[state=active]:shadow-[0_0_18px_rgba(244,63,94,0.4)]">
                      <BarChart3 className="h-4 w-4 mr-2 shrink-0" />
                      Custos
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="dashboard">
                    <VehicleFuelDashboard 
                        key={`${selectedVehicle.id}-fuel`}
                        vehicle={selectedVehicle} 
                        expenses={expensesForSelectedVehicle}
                        allVehicles={vehicles}
                        onOpenForm={handleOpenExpenseForm}
                        onDeleteExpense={deleteVehicleExpense}
                        onAddExpense={async (expenseData) => {
                            try {
                                return await addVehicleExpense(expenseData);
                            } catch (error) {
                                console.error('Error adding expense:', error);
                                return false;
                            }
                        }}
                    />
                    <VehicleFuelCharts
                        key={`${selectedVehicle.id}-fuel-charts`}
                        expenses={expensesForSelectedVehicle}
                        allVehicles={vehicles}
                    />
                </TabsContent>
                <TabsContent value="maintenanceControl">
                    <VehicleMaintenanceHistory
                        key={`${selectedVehicle.id}-maintenance-history`}
                        vehicle={selectedVehicle}
                        allVehicles={vehicles}
                        expenses={expensesForSelectedVehicle}
                        onOpenForm={(expense) => handleOpenExpenseForm(expense, 'maintenance')}
                        onDeleteExpense={deleteVehicleExpense}
                        onDeleteAllMaintenance={deleteAllMaintenanceForVehicle}
                        nextMaintenance={nextMaintenance} // Pass the nextMaintenance data
                    />
                </TabsContent>
                <TabsContent value="maintenanceSchedule">
                    <VehicleMaintenanceScheduler
                        key={`${selectedVehicle.id}-maintenance-schedule`}
                        vehicle={selectedVehicle}
                        allVehicles={vehicles}
                        expenses={expensesForSelectedVehicle}
                        maintenances={maintenancesForSelectedVehicle}
                        onAddMaintenance={addMaintenance}
                        onUpdateMaintenance={updateMaintenance}
                        onDeleteMaintenance={deleteMaintenance}
                        onDeleteAllMaintenances={deleteAllMaintenancesForVehicle}
                    />
                </TabsContent>
                <TabsContent value="manuals">
                    <VehicleManualsHub
                        key={`${selectedVehicle.id}-manuals`}
                        vehicle={selectedVehicle}
                    />
                </TabsContent>
                <TabsContent value="history">
                    <VehicleHistoryCard
                      vehicleId={selectedVehicle.id}
                      history={historyForSelectedVehicle}
                      loading={historyLoading}
                      onAddHistory={addVehicleHistory}
                      onUpdateHistory={updateVehicleHistory}
                      onDeleteHistory={deleteVehicleHistory}
                    />
                </TabsContent>
                <TabsContent value="costs">
                    <VehicleCostDashboard
                      vehicle={selectedVehicle}
                      expenses={expensesForSelectedVehicle}
                    />
                </TabsContent>
            </Tabs>
        </div>
      )}
    </div>
  );
}
// @ts-nocheck
