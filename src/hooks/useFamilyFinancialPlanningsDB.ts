"use client";

import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

import * as apiClient from '@/lib/api-client';

export type FamilyFinancialPlanningDB = apiClient.FamilyFinancialPlanning;
export type FamilyRiskProfileDB = apiClient.FamilyRiskProfile;

export type FamilyFinancialPlanningFormDataDB = {
  monthlyNetIncome: number;
  familyComposition: string;
  fixedExpenses: number;
  debts: string;
  objectives: string[];
  riskProfile: FamilyRiskProfileDB;
  name?: string;
};

export function useFamilyFinancialPlanningsDB() {
  const { data: session } = useSession();
  const [items, setItems] = useState<FamilyFinancialPlanningDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    if (!session?.user) return;

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.getFamilyFinancialPlannings();
      if (response.error) {
        setError(response.error);
        return;
      }
      setItems(response.data || []);
    } catch (err) {
      console.error('Erro ao buscar planejamentos familiares:', err);
      setError('Erro ao carregar planejamentos familiares');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const createItem = useCallback(
    async (data: FamilyFinancialPlanningFormDataDB) => {
      if (!session?.user) return null;

      try {
        const response = await apiClient.createFamilyFinancialPlanning(data);
        if (response.error) {
          setError(response.error);
          return null;
        }

        if (response.data) {
          setItems((prev) => [response.data!, ...prev]);
          return response.data!;
        }
      } catch (err) {
        console.error('Erro ao criar planejamento familiar:', err);
        setError('Erro ao criar planejamento familiar');
      }

      return null;
    },
    [session]
  );

  const createItemAuto = useCallback(
    async (
      data?: { month?: string; monthsBack?: number; name?: string }
    ): Promise<{ item: FamilyFinancialPlanningDB | null; error?: string; details?: any }> => {
      if (!session?.user) return { item: null, error: 'Não autenticado' };

      try {
        const response = await apiClient.createFamilyFinancialPlanningAuto(data);
        if (response.error) {
          const msg = response.error;
          setError(msg);
          return { item: null, error: msg, details: response.details };
        }

        if (response.data) {
          setItems((prev) => [response.data!, ...prev]);
          return { item: response.data! };
        }
      } catch (err) {
        console.error('Erro ao gerar planejamento familiar automaticamente:', err);
        setError('Erro ao gerar planejamento familiar automaticamente');
      }

      return { item: null, error: 'Erro ao gerar planejamento familiar automaticamente' };
    },
    [session]
  );

  const updateItem = useCallback(
    async (id: string, data: FamilyFinancialPlanningFormDataDB) => {
      if (!session?.user) return null;

      try {
        const response = await apiClient.updateFamilyFinancialPlanning(id, data);
        if (response.error) {
          setError(response.error);
          return null;
        }

        if (response.data) {
          setItems((prev) => prev.map((p) => (p.id === id ? response.data! : p)));
          return response.data!;
        }
      } catch (err) {
        console.error('Erro ao atualizar planejamento familiar:', err);
        setError('Erro ao atualizar planejamento familiar');
      }

      return null;
    },
    [session]
  );

  const deleteItem = useCallback(
    async (id: string) => {
      if (!session?.user) return false;

      try {
        const response = await apiClient.deleteFamilyFinancialPlanning(id);
        if (response.error) {
          setError(response.error);
          return false;
        }

        setItems((prev) => prev.filter((p) => p.id !== id));
        return true;
      } catch (err) {
        console.error('Erro ao excluir planejamento familiar:', err);
        setError('Erro ao excluir planejamento familiar');
      }

      return false;
    },
    [session]
  );

  return {
    items,
    loading,
    error,
    createItem,
    createItemAuto,
    updateItem,
    deleteItem,
    refetch: fetchItems,
  };
}
