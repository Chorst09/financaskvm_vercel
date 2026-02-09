"use client";

import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

import * as apiClient from '@/lib/api-client';

export type FinancialPlanBudgetDB = apiClient.FinancialPlanBudget;

export function useFinancialPlanBudgetsDB(planId: string | null, month: string) {
  const { data: session } = useSession();
  const [budgets, setBudgets] = useState<FinancialPlanBudgetDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBudgets = useCallback(async () => {
    if (!session?.user || !planId) {
      setBudgets([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.getFinancialPlanBudgets(planId, month);
      if (response.error) {
        setError(response.error);
        return;
      }

      setBudgets(response.data || []);
    } catch (err) {
      setError('Erro ao carregar orçamento do plano');
      console.error('Erro ao buscar orçamentos:', err);
    } finally {
      setLoading(false);
    }
  }, [session, planId, month]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const upsertBudget = useCallback(
    async (data: { month: string; categoryId: string; plannedAmount: number; notes?: string }) => {
      if (!session?.user || !planId) return false;

      try {
        const response = await apiClient.upsertFinancialPlanBudget(planId, data);
        if (response.error) {
          setError(response.error);
          return false;
        }

        if (response.data) {
          setBudgets(prev => {
            const next = prev.filter(b => b.id !== response.data!.id);
            next.push(response.data!);
            next.sort((a, b) => (a.category?.name || '').localeCompare(b.category?.name || ''));
            return next;
          });
          return true;
        }
      } catch (err) {
        setError('Erro ao salvar orçamento do plano');
        console.error('Erro ao salvar orçamento:', err);
      }

      return false;
    },
    [session, planId]
  );

  const deleteBudget = useCallback(
    async (budgetId: string) => {
      if (!session?.user || !planId) return false;

      try {
        const response = await apiClient.deleteFinancialPlanBudget(planId, budgetId);
        if (response.error) {
          setError(response.error);
          return false;
        }

        setBudgets(prev => prev.filter(b => b.id !== budgetId));
        return true;
      } catch (err) {
        setError('Erro ao excluir item de orçamento');
        console.error('Erro ao excluir orçamento:', err);
      }

      return false;
    },
    [session, planId]
  );

  return {
    budgets,
    loading,
    error,
    upsertBudget,
    deleteBudget,
    refetch: fetchBudgets,
  };
}

