import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { Investment } from '@prisma/client';

export interface InvestmentFormDataDB {
  name: string;
  type: string;
  initialAmount: number;
  currentAmount: number;
  purchaseDate: string;
}

export function useInvestmentsDB() {
  const { data: session } = useSession();
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvestments = useCallback(async () => {
    if (!session?.user) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const response = await fetch('/api/investments');
      
      if (!response.ok) {
        throw new Error('Erro ao carregar investimentos');
      }

      const data = await response.json();
      setInvestments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchInvestments();
  }, [fetchInvestments]);

  const addInvestment = useCallback(async (data: InvestmentFormDataDB) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch('/api/investments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao criar investimento');
      }

      const newInvestment = await response.json();
      setInvestments(prev => [newInvestment, ...prev]);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const updateInvestment = useCallback(async (id: string, data: Partial<InvestmentFormDataDB>) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch(`/api/investments/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao atualizar investimento');
      }

      const updatedInvestment = await response.json();
      setInvestments(prev => 
        prev.map(investment => 
          investment.id === id ? updatedInvestment : investment
        )
      );
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const deleteInvestment = useCallback(async (id: string) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch(`/api/investments/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Erro ao deletar investimento');
      }

      setInvestments(prev => prev.filter(investment => investment.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const getInvestmentById = useCallback((investmentId: string): Investment | undefined => {
    return investments.find(investment => investment.id === investmentId);
  }, [investments]);

  return {
    investments,
    loading,
    error,
    addInvestment,
    updateInvestment,
    deleteInvestment,
    getInvestmentById,
    refetch: fetchInvestments,
  };
}