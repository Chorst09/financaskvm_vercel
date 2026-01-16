"use client";

import { useState, useEffect, useCallback } from 'react';
import type { VehicleExpense, VehicleExpenseFormData } from '@/lib/types';

export function useVehicleExpensesDB() {
  const [vehicleExpenses, setVehicleExpenses] = useState<VehicleExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/vehicle-expenses');
      
      if (!response.ok) {
        throw new Error('Erro ao buscar despesas de veículos');
      }
      
      const data = await response.json();
      setVehicleExpenses(data);
    } catch (err) {
      console.error('Erro ao buscar despesas:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const addVehicleExpense = useCallback(async (expenseData: VehicleExpenseFormData) => {
    try {
      const response = await fetch('/api/vehicle-expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(expenseData),
      });

      if (!response.ok) {
        throw new Error('Erro ao adicionar despesa');
      }

      const newExpense = await response.json();
      setVehicleExpenses(prev => [newExpense, ...prev].sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      ));
      
      return newExpense;
    } catch (err) {
      console.error('Erro ao adicionar despesa:', err);
      throw err;
    }
  }, []);

  const updateVehicleExpense = useCallback(async (updatedExpense: VehicleExpense) => {
    try {
      const response = await fetch(`/api/vehicle-expenses/${updatedExpense.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedExpense),
      });

      if (!response.ok) {
        throw new Error('Erro ao atualizar despesa');
      }

      const updated = await response.json();
      setVehicleExpenses(prev =>
        prev.map(expense => expense.id === updated.id ? updated : expense)
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      );
      
      return updated;
    } catch (err) {
      console.error('Erro ao atualizar despesa:', err);
      throw err;
    }
  }, []);

  const deleteVehicleExpense = useCallback(async (expenseId: string) => {
    try {
      const response = await fetch(`/api/vehicle-expenses/${expenseId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Erro ao excluir despesa');
      }

      setVehicleExpenses(prev => prev.filter(expense => expense.id !== expenseId));
    } catch (err) {
      console.error('Erro ao excluir despesa:', err);
      throw err;
    }
  }, []);

  const getExpensesForVehicle = useCallback((vehicleId: string): VehicleExpense[] => {
    return vehicleExpenses.filter(expense => expense.vehicleId === vehicleId);
  }, [vehicleExpenses]);

  const deleteExpensesForVehicle = useCallback(async (vehicleId: string) => {
    const expensesToDelete = vehicleExpenses.filter(e => e.vehicleId === vehicleId);
    
    try {
      await Promise.all(
        expensesToDelete.map(expense => 
          fetch(`/api/vehicle-expenses/${expense.id}`, { method: 'DELETE' })
        )
      );
      
      setVehicleExpenses(prev => prev.filter(expense => expense.vehicleId !== vehicleId));
    } catch (err) {
      console.error('Erro ao excluir despesas do veículo:', err);
      throw err;
    }
  }, [vehicleExpenses]);

  const deleteAllMaintenanceForVehicle = useCallback(async (vehicleId: string) => {
    const maintenanceToDelete = vehicleExpenses.filter(
      e => e.vehicleId === vehicleId && e.expenseType === 'maintenance'
    );
    
    try {
      await Promise.all(
        maintenanceToDelete.map(expense => 
          fetch(`/api/vehicle-expenses/${expense.id}`, { method: 'DELETE' })
        )
      );
      
      setVehicleExpenses(prev => 
        prev.filter(expense => 
          expense.vehicleId !== vehicleId || expense.expenseType !== 'maintenance'
        )
      );
    } catch (err) {
      console.error('Erro ao excluir manutenções do veículo:', err);
      throw err;
    }
  }, [vehicleExpenses]);

  return {
    vehicleExpenses,
    loading,
    error,
    addVehicleExpense,
    updateVehicleExpense,
    deleteVehicleExpense,
    getExpensesForVehicle,
    deleteExpensesForVehicle,
    deleteAllMaintenanceForVehicle,
    refetch: fetchExpenses,
  };
}
