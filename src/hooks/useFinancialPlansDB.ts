"use client";

import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

import * as apiClient from '@/lib/api-client';

export type FinancialPlanDB = apiClient.FinancialPlan;
export type FinancialPlanStatusDB = apiClient.FinancialPlanStatus;

export type FinancialPlanFormDataDB = {
  name: string;
  startMonth: string; // YYYY-MM
  endMonth?: string | null; // YYYY-MM
  monthlySavingsTarget?: number;
  status?: FinancialPlanStatusDB;
};

export function useFinancialPlansDB() {
  const { data: session } = useSession();
  const [plans, setPlans] = useState<FinancialPlanDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPlans = useCallback(async () => {
    if (!session?.user) return;

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.getFinancialPlans();
      if (response.error) {
        setError(response.error);
        return;
      }

      setPlans(response.data || []);
    } catch (err) {
      setError('Erro ao carregar planos');
      console.error('Erro ao buscar planos:', err);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const addPlan = useCallback(
    async (data: FinancialPlanFormDataDB) => {
      if (!session?.user) return false;

      try {
        const response = await apiClient.createFinancialPlan({
          name: data.name,
          startMonth: data.startMonth,
          endMonth: data.endMonth || undefined,
          monthlySavingsTarget: data.monthlySavingsTarget ?? 0,
          status: data.status,
        });

        if (response.error) {
          setError(response.error);
          return false;
        }

        if (response.data) {
          setPlans(prev => [response.data!, ...prev]);
          return true;
        }
      } catch (err) {
        setError('Erro ao criar plano');
        console.error('Erro ao criar plano:', err);
      }

      return false;
    },
    [session]
  );

  const updatePlan = useCallback(
    async (id: string, data: Partial<FinancialPlanFormDataDB>) => {
      if (!session?.user) return false;

      try {
        const response = await apiClient.updateFinancialPlan(id, {
          ...data,
          endMonth: data.endMonth === undefined ? undefined : (data.endMonth ?? null),
        });

        if (response.error) {
          setError(response.error);
          return false;
        }

        if (response.data) {
          setPlans(prev => prev.map(p => (p.id === id ? response.data! : p)));
          return true;
        }
      } catch (err) {
        setError('Erro ao atualizar plano');
        console.error('Erro ao atualizar plano:', err);
      }

      return false;
    },
    [session]
  );

  const deletePlan = useCallback(
    async (id: string) => {
      if (!session?.user) return false;

      try {
        const response = await apiClient.deleteFinancialPlan(id);
        if (response.error) {
          setError(response.error);
          return false;
        }

        setPlans(prev => prev.filter(p => p.id !== id));
        return true;
      } catch (err) {
        setError('Erro ao excluir plano');
        console.error('Erro ao excluir plano:', err);
      }

      return false;
    },
    [session]
  );

  return {
    plans,
    loading,
    error,
    addPlan,
    updatePlan,
    deletePlan,
    refetch: fetchPlans,
  };
}

