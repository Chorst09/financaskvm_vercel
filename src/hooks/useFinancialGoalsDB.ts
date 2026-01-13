"use client";

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import * as apiClient from '@/lib/api-client';

export interface FinancialGoalDB {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FinancialGoalFormDataDB {
  name: string;
  targetAmount: number;
  deadline: string;
  currentAmount?: number;
  category?: string;
}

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
      const response = await apiClient.createFinancialGoal(
        data.name,
        data.targetAmount,
        data.deadline,
        data.currentAmount,
        data.category
      );

      if (response.error) {
        setError(response.error);
        return false;
      }

      if (response.data) {
        setGoals(prev => [response.data!, ...prev]);
        return true;
      }
    } catch (err) {
      setError('Erro ao criar meta financeira');
      console.error('Erro ao criar meta:', err);
    }

    return false;
  }, [session]);

  const updateGoal = useCallback(async (id: string, data: Partial<FinancialGoalFormDataDB>) => {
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