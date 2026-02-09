"use client";

import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

import * as apiClient from '@/lib/api-client';

export function useFinancialGoalContributionsAllDB() {
  const { data: session } = useSession();
  const [contributions, setContributions] = useState<apiClient.FinancialGoalContribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchContributions = useCallback(async () => {
    if (!session?.user) return;

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.getAllFinancialGoalContributions();

      if (response.error) {
        setError(response.error);
        return;
      }

      setContributions(response.data || []);
    } catch (err) {
      setError('Erro ao carregar transferências de metas');
      console.error('Erro ao buscar contribuições (all):', err);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchContributions();
  }, [fetchContributions]);

  return {
    contributions,
    loading,
    error,
    refetch: fetchContributions,
  };
}

