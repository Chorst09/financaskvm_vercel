"use client";

import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

import * as apiClient from '@/lib/api-client';

export function useFinancialGoalContributionsDB(goalId: string | null) {
  const { data: session } = useSession();
  const [contributions, setContributions] = useState<apiClient.FinancialGoalContribution[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContributions = useCallback(async () => {
    if (!session?.user || !goalId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.getFinancialGoalContributions(goalId);

      if (response.error) {
        setError(response.error);
        return;
      }

      setContributions(response.data || []);
    } catch (err) {
      setError('Erro ao carregar transferências da meta');
      console.error('Erro ao buscar contribuições:', err);
    } finally {
      setLoading(false);
    }
  }, [goalId, session]);

  useEffect(() => {
    if (!goalId) {
      setContributions([]);
      return;
    }
    fetchContributions();
  }, [fetchContributions]);

  const addContribution = useCallback(
    async (data: {
      date: string;
      description: string;
      amount: number;
      type: apiClient.FinancialGoalContributionType;
    }) => {
      if (!session?.user || !goalId) return false;

      try {
        const response = await apiClient.createFinancialGoalContribution(goalId, data);

        if (response.error) {
          setError(response.error);
          return false;
        }

        if (response.data?.contribution) {
          setContributions(prev => [response.data!.contribution, ...prev]);
          return true;
        }
      } catch (err) {
        setError('Erro ao adicionar transferência');
        console.error('Erro ao criar contribuição:', err);
      }

      return false;
    },
    [goalId, session]
  );

  const deleteContribution = useCallback(
    async (contributionId: string) => {
      if (!session?.user || !goalId) return false;

      try {
        const response = await apiClient.deleteFinancialGoalContribution(goalId, contributionId);

        if (response.error) {
          setError(response.error);
          return false;
        }

        setContributions(prev => prev.filter(c => c.id !== contributionId));
        return true;
      } catch (err) {
        setError('Erro ao remover transferência');
        console.error('Erro ao deletar contribuição:', err);
      }

      return false;
    },
    [goalId, session]
  );

  return {
    contributions,
    loading,
    error,
    addContribution,
    deleteContribution,
    refetch: fetchContributions,
  };
}
