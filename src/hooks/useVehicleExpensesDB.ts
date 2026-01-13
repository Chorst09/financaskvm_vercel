"use client";

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import * as apiClient from '@/lib/api-client';

export interface VehicleExpenseDB {
  id: string;
  vehicleId: string;
  description: string;
  amount: number;
  type: 'fuel' | 'maintenance' | 'documents' | 'insurance' | 'other';
  date: string;
  odometer?: number;
  fuelType?: 'gasoline' | 'ethanol' | 'diesel';
  quantity?: number;
  pricePerLiter?: number;
  vehicle?: {
    id: string;
    name: string;
    brand: string;
    model: string;
    licensePlate: string;
  };
}

export interface VehicleExpenseFormDataDB {
  vehicleId: string;
  description: string;
  amount: number;
  type: 'fuel' | 'maintenance' | 'documents' | 'insurance' | 'other';
  date: string;
  odometer?: number;
  fuelType?: 'gasoline' | 'ethanol' | 'diesel';
  quantity?: number;
  pricePerLiter?: number;
}

export function useVehicleExpensesDB() {
  const { data: session } = useSession();
  const [vehicleExpenses, setVehicleExpenses] = useState<VehicleExpenseDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVehicleExpenses = useCallback(async (vehicleId?: string, startDate?: string, endDate?: string) => {
    if (!session?.user) return;

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.getVehicleExpenses(vehicleId, startDate, endDate);
      
      if (response.error) {
        setError(response.error);
        return;
      }

      setVehicleExpenses(response.data || []);
    } catch (err) {
      setError('Erro ao carregar despesas de veículos');
      console.error('Erro ao buscar despesas:', err);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchVehicleExpenses();
  }, [fetchVehicleExpenses]);

  const addVehicleExpense = useCallback(async (data: VehicleExpenseFormDataDB) => {
    if (!session?.user) return false;

    try {
      const response = await apiClient.createVehicleExpense(
        data.vehicleId,
        data.description,
        data.amount,
        data.type,
        data.date,
        data.odometer,
        data.fuelType,
        data.quantity,
        data.pricePerLiter
      );

      if (response.error) {
        setError(response.error);
        return false;
      }

      if (response.data) {
        setVehicleExpenses(prev => [response.data!, ...prev]);
        return true;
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
      const response = await apiClient.updateVehicleExpense(id, data);

      if (response.error) {
        setError(response.error);
        return false;
      }

      if (response.data) {
        setVehicleExpenses(prev => 
          prev.map(expense => expense.id === id ? response.data! : expense)
        );
        return true;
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
      const response = await apiClient.deleteVehicleExpense(id);

      if (response.error) {
        setError(response.error);
        return false;
      }

      setVehicleExpenses(prev => prev.filter(expense => expense.id !== id));
      return true;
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
    const expensesToDelete = vehicleExpenses.filter(expense => expense.vehicleId === vehicleId);
    
    for (const expense of expensesToDelete) {
      await deleteVehicleExpense(expense.id);
    }
  }, [vehicleExpenses, deleteVehicleExpense]);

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