import { useState, useEffect, useCallback } from 'react';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  bulkCreateTransactions,
  Transaction,
} from '@/lib/api-client';
import { useActiveUserId } from './useActiveUserId';

export function useTransactions(
  startDate?: string,
  endDate?: string,
  categoryId?: string
) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { userId, canEdit } = useActiveUserId();

  const fetchTransactions = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const result = await getTransactions(startDate, endDate, categoryId);

    if (result.error) {
      setError(result.error);
    } else if (result.data) {
      setTransactions(result.data);
    }

    setLoading(false);
  }, [startDate, endDate, categoryId, userId]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const addTransaction = useCallback(
    async (
      description: string,
      amount: number,
      type: 'income' | 'expense',
      date: string,
      categoryId?: string,
      categoryName?: string,
      bankAccountId?: string,
      creditCardId?: string,
      status: 'pending' | 'completed' | 'cancelled' = 'completed'
    ) => {
      if (!canEdit) {
        setError('Você não tem permissão para editar');
        return { error: 'Você não tem permissão para editar' };
      }
      const result = await createTransaction(
        description,
        amount,
        type,
        date,
        categoryId,
        categoryName,
        bankAccountId,
        creditCardId,
        status
      );

      if (result.error) {
        setError(result.error);
        return false;
      }

      if (result.data) {
        setTransactions((prev) => [result.data!, ...prev]);
      }

      return true;
    },
    []
  );

  const editTransaction = useCallback(
    async (
      id: string,
      data: {
        description?: string;
        amount?: number;
        type?: 'income' | 'expense';
        date?: string;
        categoryId?: string;
        categoryName?: string;
        bankAccountId?: string;
        creditCardId?: string;
        status?: 'pending' | 'completed' | 'cancelled';
      }
    ) => {
      if (!canEdit) {
        setError('Você não tem permissão para editar');
        return false;
      }

      const result = await updateTransaction(id, data);

      if (result.error) {
        setError(result.error);
        return false;
      }

      if (result.data) {
        setTransactions((prev) =>
          prev.map((transaction) =>
            transaction.id === id ? result.data! : transaction
          )
        );
      }

      return true;
    },
    [canEdit]
  );

  const removeTransaction = useCallback(
    async (id: string) => {
      if (!canEdit) {
        setError('Você não tem permissão para editar');
        return false;
      }

      const result = await deleteTransaction(id);

      if (result.error) {
        setError(result.error);
        return false;
      }

      setTransactions((prev) => prev.filter((transaction) => transaction.id !== id));
      return true;
    },
    [canEdit]
  );

  const addMultipleTransactions = useCallback(
    async (transactionsData: Array<{
      description: string;
      amount: number;
      type: 'income' | 'expense';
      date: string;
      categoryId?: string;
      bankAccountId?: string;
      creditCardId?: string;
      status?: 'pending' | 'completed' | 'cancelled';
    }>) => {
      if (!canEdit) {
        setError('Você não tem permissão para editar');
        return { success: false, error: 'Você não tem permissão para editar' };
      }

      const result = await bulkCreateTransactions(transactionsData);

      if (result.error) {
        setError(result.error);
        return { success: false, error: result.error };
      }

      if (result.data) {
        // Adicionar as transações criadas com sucesso à lista
        setTransactions((prev) => [...result.data!.transactions, ...prev]);
        
        return {
          success: true,
          results: result.data.results,
          transactions: result.data.transactions,
        };
      }

      return { success: false, error: 'Erro desconhecido' };
    },
    [canEdit]
  );

  return {
    transactions,
    setTransactions,
    loading,
    error,
    addTransaction,
    editTransaction,
    removeTransaction,
    addMultipleTransactions,
    refetch: fetchTransactions,
    isReady: !loading,
    canEdit, // Exportar permissão
  };
}
