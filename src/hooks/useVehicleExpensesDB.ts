"use client";

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import type { FuelType, VehicleExpense, VehicleExpenseFormData } from '@/lib/types';

export interface VehicleExpenseDB extends VehicleExpense {
  type?: VehicleExpense['expenseType'];
  pricePerLiter?: number;
  vehicle?: {
    id: string;
    name: string;
    brand: string;
    model: string;
    licensePlate: string;
  };
}

export interface VehicleExpenseFormDataDB extends VehicleExpenseFormData {
  fuelType?: FuelType;
  pricePerLiter?: number;
}

export function useVehicleExpensesDB() {
  const { data: session } = useSession();
  const [vehicleExpenses, setVehicleExpenses] = useState<VehicleExpenseDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Helper function to map API response to expected format
  const mapExpenseFromAPI = (apiExpense: any): VehicleExpenseDB => ({
    id: apiExpense.id,
    vehicleId: apiExpense.vehicleId,
    description: apiExpense.description,
    amount: Number(apiExpense.amount ?? 0),
    expenseType: apiExpense.expenseType || apiExpense.type, // Map 'type' to 'expenseType'
    date: apiExpense.date,
    odometer: apiExpense.odometer,
    fuelType: apiExpense.fuelType,
    pricePerLiter: apiExpense.pricePerLiter,
    liters: (apiExpense.expenseType || apiExpense.type) === 'fuel' ? apiExpense.liters ?? apiExpense.quantity : undefined,
    quantity: (apiExpense.expenseType || apiExpense.type) === 'maintenance' ? apiExpense.quantity : undefined,
    station: apiExpense.station,
    maintenanceType: apiExpense.maintenanceType,
    fileDataUri: apiExpense.fileDataUri,
    fileName: apiExpense.fileName,
    fileType: apiExpense.fileType,
    vehicle: apiExpense.vehicle,
  });

  const fetchVehicleExpenses = useCallback(async (vehicleId?: string, startDate?: string, endDate?: string, silent = false) => {
    if (!session?.user) {
      if (!silent) setLoading(false);
      return;
    }

    if (!silent) setLoading(true);
    setError(null);

    try {
      let url = '/api/vehicle-expenses';
      const params = new URLSearchParams();
      
      if (vehicleId) params.append('vehicleId', vehicleId);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setVehicleExpenses((data || []).map(mapExpenseFromAPI));
        console.log(`✅ Carregadas ${data?.length || 0} despesas de veículos`);
      } else {
        const errorData = await response.text();
        setError(`Erro ${response.status}: ${errorData}`);
      }
    } catch (err) {
      setError('Erro ao carregar despesas de veículos');
      console.error('Erro ao buscar despesas:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchVehicleExpenses();
  }, [fetchVehicleExpenses]);

  useEffect(() => {
    const handleVehicleExpensesUpdated = () => {
      fetchVehicleExpenses(undefined, undefined, undefined, true);
    };

    window.addEventListener('vehicleExpensesUpdated', handleVehicleExpensesUpdated);

    return () => {
      window.removeEventListener('vehicleExpensesUpdated', handleVehicleExpensesUpdated);
    };
  }, [fetchVehicleExpenses]);

  const addVehicleExpense = useCallback(async (data: VehicleExpenseFormDataDB) => {
    if (!session?.user) return false;

    try {
      const response = await fetch('/api/vehicle-expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const newExpense = await response.json();
        setVehicleExpenses(prev => [mapExpenseFromAPI(newExpense), ...prev]);
        window.dispatchEvent(new CustomEvent('vehicleExpensesUpdated'));
        return true;
      } else {
        const errorData = await response.text();
        setError(`Erro ${response.status}: ${errorData}`);
        return false;
      }
    } catch (err) {
      setError('Erro ao criar despesa de veículo');
      console.error('Erro ao criar despesa:', err);
    }

    return false;
  }, [session]);

  const updateVehicleExpense = useCallback(async (id: string, data: Partial<VehicleExpenseFormDataDB>) => {
    if (!session?.user) return false;

    try {
      const response = await fetch(`/api/vehicle-expenses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const updatedExpense = await response.json();
        setVehicleExpenses(prev => 
          prev.map(expense => expense.id === id ? mapExpenseFromAPI(updatedExpense) : expense)
        );
        window.dispatchEvent(new CustomEvent('vehicleExpensesUpdated'));
        return true;
      } else {
        const errorData = await response.text();
        setError(`Erro ${response.status}: ${errorData}`);
        return false;
      }
    } catch (err) {
      setError('Erro ao atualizar despesa de veículo');
      console.error('Erro ao atualizar despesa:', err);
    }

    return false;
  }, [session]);

  const deleteVehicleExpense = useCallback(async (id: string) => {
    if (!session?.user) return false;

    try {
      const response = await fetch(`/api/vehicle-expenses/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        setVehicleExpenses(prev => prev.filter(expense => expense.id !== id));
        window.dispatchEvent(new CustomEvent('vehicleExpensesUpdated'));
        return true;
      } else {
        const errorData = await response.text();
        setError(`Erro ${response.status}: ${errorData}`);
        return false;
      }
    } catch (err) {
      setError('Erro ao deletar despesa de veículo');
      console.error('Erro ao deletar despesa:', err);
    }

    return false;
  }, [session]);

  const getExpensesForVehicle = useCallback((vehicleId: string): VehicleExpenseDB[] => {
    return vehicleExpenses.filter(expense => expense.vehicleId === vehicleId);
  }, [vehicleExpenses]);

  const deleteExpensesForVehicle = useCallback(async (vehicleId: string) => {
    try {
      const response = await fetch(`/api/vehicle-expenses?vehicleId=${encodeURIComponent(vehicleId)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) {
        const message = await response.text();
        setError(`Erro ${response.status}: ${message}`);
        return false;
      }
      setVehicleExpenses(prev => prev.filter(expense => expense.vehicleId !== vehicleId));
      window.dispatchEvent(new CustomEvent('vehicleExpensesUpdated'));
      return true;
    } catch (err) {
      setError('Erro ao deletar despesas do veículo');
      console.error('Erro ao deletar despesas do veículo:', err);
      return false;
    }
  }, []);

  return {
    vehicleExpenses,
    loading,
    error,
    addVehicleExpense,
    updateVehicleExpense,
    deleteVehicleExpense,
    getExpensesForVehicle,
    deleteExpensesForVehicle,
    refetch: fetchVehicleExpenses,
  };
}
