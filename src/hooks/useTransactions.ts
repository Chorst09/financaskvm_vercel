import { useState, useEffect, useCallback } from 'react';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  Transaction,
} from '@/lib/api-client';

export function useTransactions(
  startDate?: string,
  endDate?: string,
  categoryId?: string
) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);

    const result = await getTransactions(startDate, endDate, categoryId);

    if (result.error) {
      setError(result.error);
    } else if (result.data) {
      setTransactions(result.data);
    }

    setLoading(false);
  }, [startDate, endDate, categoryId]);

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
      bankAccountId?: string,
      creditCardId?: string,
      status: 'pending' | 'completed' | 'cancelled' = 'completed'
    ) => {
      const result = await createTransaction(
        description,
        amount,
        type,
        date,
        categoryId,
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
        bankAccountId?: string;
        creditCardId?: string;
        status?: 'pending' | 'completed' | 'cancelled';
      }
    ) => {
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
    []
  );

  const removeTransaction = useCallback(
    async (id: string) => {
      const result = await deleteTransaction(id);

      if (result.error) {
        setError(result.error);
        return false;
      }

      setTransactions((prev) => prev.filter((transaction) => transaction.id !== id));
      return true;
    },
    []
  );

  return {
    transactions,
    setTransactions,
    loading,
    error,
    addTransaction,
    editTransaction,
    removeTransaction,
    refetch: fetchTransactions,
    isReady: !loading,
  };
}
