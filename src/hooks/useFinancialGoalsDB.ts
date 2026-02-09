"use client";

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import * as apiClient from '@/lib/api-client';

export type FinancialGoalDB = apiClient.FinancialGoal;

export type FinancialGoalFormDataDB = {
  name: string;
  description?: string;
  targetAmount: number;
  currentAmount?: number; // saldo inicial
  startDate: string;
  deadline: string;
  category?: string;
  priority?: number;
  status?: apiClient.FinancialGoalStatus;
};

export function useFinancialGoalsDB() {
  const { data: session } = useSession();
  const [goals, setGoals] = useState<FinancialGoalDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGoals = useCallback(async () => {
    if (!session?.user) return;

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.getFinancialGoals();
      
      if (response.error) {
        setError(response.error);
        return;
      }

      setGoals(response.data || []);
    } catch (err) {
      setError('Erro ao carregar metas financeiras');
      console.error('Erro ao buscar metas:', err);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const addGoal = useCallback(async (data: FinancialGoalFormDataDB) => {
    if (!session?.user) return false;

    try {
      const response = await apiClient.createFinancialGoal(data);

      if (response.error) {
        setError(response.error);
        return false;
      }

      if (response.data) {
        setGoals(prev => {
          const next = [...prev, response.data!];
          // manter consistente com a ordenação do backend (deadline asc)
          next.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
          return next;
        });
        return true;
      }
    } catch (err) {
      setError('Erro ao criar meta financeira');
      console.error('Erro ao criar meta:', err);
    }

    return false;
  }, [session]);

  const updateGoal = useCallback(async (id: string, data: Partial<Omit<FinancialGoalFormDataDB, 'currentAmount'>>) => {
    if (!session?.user) return false;

    try {
      const response = await apiClient.updateFinancialGoal(id, data);

      if (response.error) {
        setError(response.error);
        return false;
      }

      if (response.data) {
        setGoals(prev => 
          prev.map(goal => goal.id === id ? response.data! : goal)
        );
        return true;
      }
    } catch (err) {
      setError('Erro ao atualizar meta financeira');
      console.error('Erro ao atualizar meta:', err);
    }

    return false;
  }, [session]);

  const deleteGoal = useCallback(async (id: string) => {
    if (!session?.user) return false;

    try {
      const response = await apiClient.deleteFinancialGoal(id);

      if (response.error) {
        setError(response.error);
        return false;
      }

      setGoals(prev => prev.filter(goal => goal.id !== id));
      return true;
    } catch (err) {
      setError('Erro ao deletar meta financeira');
      console.error('Erro ao deletar meta:', err);
    }

    return false;
  }, [session]);

  const getGoalById = useCallback((goalId: string): FinancialGoalDB | undefined => {
    return goals.find(goal => goal.id === goalId);
  }, [goals]);

  return {
    goals,
    loading,
    error,
    addGoal,
    updateGoal,
    deleteGoal,
    getGoalById,
    refetch: fetchGoals,
  };
}
