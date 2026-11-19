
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
    <div className="w-full p-3 sm:p-6 md:p-8 space-y-6">
       <Dialog open={isVehicleFormOpen} onOpenChange={setVehicleFormOpen}>
        <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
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
        <Card className="text-center py-16 bg-gradient-to-br from-slate-50 to-slate-100 border-0 shadow-xl">
            <CardHeader>
                <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mb-4">
                  <Car className="h-10 w-10 text-blue-600" />
                </div>
                <CardTitle className="mt-4 font-headline text-2xl">
                  {vehicles.length === 0 ? 'Nenhum veículo cadastrado' : 'Selecione um veículo'}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <CardDescription className="text-lg mb-6">
                  {vehicles.length === 0 
                    ? 'Comece adicionando seu primeiro veículo para gerenciar os gastos de forma inteligente.'
                    : 'Escolha um veículo no seletor acima para ver os detalhes e análises.'}
                </CardDescription>
                {vehicles.length === 0 && (
                  <Button 
                    className="mt-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg px-8 py-3 text-lg" 
                    onClick={() => handleOpenVehicleForm(null)}
                  >
                      <PlusCircle className="mr-2 h-5 w-5" /> Adicionar Primeiro Veículo
                  </Button>
                )}
            </CardContent>
        </Card>
      ) : (
        <div>
            <Card className="mb-6 bg-gradient-to-r from-slate-500 to-slate-600 text-white border-0 shadow-xl">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-6">
                      <div className="relative">
                        {selectedVehicle.photoUrl ? (
                          <Image 
                              src={selectedVehicle.photoUrl} 
                              alt={`Foto de ${selectedVehicle.name}`} 
                              width={80} 
                              height={80} 
                              className="rounded-xl object-cover w-20 h-20 border-2 border-white/20 shadow-lg"
                          />
                        ) : (
                          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                            <BankLogo logoKey={selectedVehicle.logoKey} type="vehicle" className="h-10 w-10 text-white" />
                          </div>
                        )}
                      </div>
                      <div>
                          <h2 className="text-2xl font-bold font-headline text-white mb-1">{selectedVehicle.name}</h2>
                          <p className="text-slate-300 text-lg">{selectedVehicle.brand} {selectedVehicle.model}</p>
                          <div className="flex items-center gap-4 mt-2">
                            <span className="text-sm bg-white/10 px-3 py-1 rounded-full">Ano: {selectedVehicle.year}</span>
                            {selectedVehicle.plate && (
                              <span className="text-sm bg-white/10 px-3 py-1 rounded-full">Placa: {selectedVehicle.plate}</span>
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
                          // Atualizar o veículo na lista
                          updateVehicle(selectedVehicle.id, { ...selectedVehicle, photoUrl });
                        }}
                      />
                      <Button variant="ghost" size="icon" onClick={() => handleOpenVehicleForm(selectedVehicle)} className="text-white hover:bg-white/10">
                          <Edit className="h-5 w-5" />
                          <span className="sr-only">Editar Veículo</span>
                      </Button>
                      <AlertDialog>
                          <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-red-400 hover:text-red-300 hover:bg-red-500/10">
                              <Trash2 className="h-5 w-5" />
                              <span className="sr-only">Excluir Veículo</span>
                          </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                          <AlertDialogHeader>
                              <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                              <AlertDialogDescription>
                              Tem certeza que deseja excluir o veículo "{selectedVehicle.name}"? Todas as despesas associadas a ele também serão removidas. Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteVehicle(selectedVehicle.id)} className="bg-destructive hover:bg-destructive/90">Excluir</AlertDialogAction>
                          </AlertDialogFooter>
                          </AlertDialogContent>
                      </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>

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

            <Tabs defaultValue="dashboard" className="w-full">
                <TabsList className="grid w-full grid-cols-6 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-slate-700 dark:to-slate-800 p-1 rounded-xl shadow-inner border border-blue-200 dark:border-slate-700">
                    <TabsTrigger value="dashboard" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg font-medium text-slate-700 dark:text-slate-300">
                      <Fuel className="h-4 w-4 mr-2" />
                      Abastecimentos
                    </TabsTrigger>
                    <TabsTrigger value="maintenanceControl" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg font-medium text-slate-700 dark:text-slate-300">
                      <Car className="h-4 w-4 mr-2" />
                      Controle de Manutenções
                    </TabsTrigger>
                    <TabsTrigger value="maintenanceSchedule" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg font-medium text-slate-700 dark:text-slate-300">
                      <PlusCircle className="h-4 w-4 mr-2" />
                      Agendar Manutenções
                    </TabsTrigger>
                    <TabsTrigger value="manuals" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg font-medium text-slate-700 dark:text-slate-300">
                      <BookOpen className="h-4 w-4 mr-2" />
                      Manual do Veículo
                    </TabsTrigger>
                    <TabsTrigger value="history" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg font-medium text-slate-700 dark:text-slate-300">
                      <HistoryIcon className="h-4 w-4 mr-2" />
                      Histórico
                    </TabsTrigger>
                    <TabsTrigger value="costs" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg font-medium text-slate-700 dark:text-slate-300">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Custo do Veículo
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
