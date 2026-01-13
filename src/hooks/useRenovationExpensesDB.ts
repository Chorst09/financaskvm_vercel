import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { RenovationExpense, Renovation } from '@prisma/client';

export interface RenovationExpenseFormDataDB {
  renovationId: string;
  description: string;
  amount: number;
  category?: string;
  date: string;
  supplier?: string;
  notes?: string;
}

export interface RenovationExpenseWithRenovation extends RenovationExpense {
  renovation: {
    id: string;
    name: string;
  };
}

export function useRenovationExpensesDB() {
  const { data: session } = useSession();
  const [renovationExpenses, setRenovationExpenses] = useState<RenovationExpenseWithRenovation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRenovationExpenses = useCallback(async (renovationId?: string) => {
    if (!session?.user) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const url = renovationId 
        ? `/api/renovation-expenses?renovationId=${renovationId}`
        : '/api/renovation-expenses';
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Erro ao carregar despesas de renovação');
      }

      const data = await response.json();
      setRenovationExpenses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchRenovationExpenses();
  }, [fetchRenovationExpenses]);

  const addRenovationExpense = useCallback(async (data: RenovationExpenseFormDataDB) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch('/api/renovation-expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao criar despesa de renovação');
      }

      const newExpense = await response.json();
      setRenovationExpenses(prev => [newExpense, ...prev]);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const updateRenovationExpense = useCallback(async (id: string, data: Partial<RenovationExpenseFormDataDB>) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch(`/api/renovation-expenses/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao atualizar despesa de renovação');
      }

      const updatedExpense = await response.json();
      setRenovationExpenses(prev => 
        prev.map(expense => 
          expense.id === id ? updatedExpense : expense
        )
      );
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const deleteRenovationExpense = useCallback(async (id: string) => {
    if (!session?.user) return false;

    try {
      setError(null);
      const response = await fetch(`/api/renovation-expenses/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Erro ao deletar despesa de renovação');
      }

      setRenovationExpenses(prev => prev.filter(expense => expense.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      return false;
    }
  }, [session]);

  const getRenovationExpenseById = useCallback((expenseId: string): RenovationExpenseWithRenovation | undefined => {
    return renovationExpenses.find(expense => expense.id === expenseId);
  }, [renovationExpenses]);

  const getExpensesForRenovation = useCallback((renovationId: string): RenovationExpenseWithRenovation[] => {
    return renovationExpenses.filter(expense => expense.renovationId === renovationId);
  }, [renovationExpenses]);

  return {
    renovationExpenses,
    loading,
    error,
    addRenovationExpense,
    updateRenovationExpense,
    deleteRenovationExpense,
    getRenovationExpenseById,
    getExpensesForRenovation,
    refetch: fetchRenovationExpenses,
  };
}