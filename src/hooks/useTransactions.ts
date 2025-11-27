import { useState, useEffect, useCallback } from 'react';
import {
  getTransactions,
  createTransaction,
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
      creditCardId?: string
    ) => {
      const result = await createTransaction(
        description,
        amount,
        type,
        date,
        categoryId,
        bankAccountId,
        creditCardId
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

  return {
    transactions,
    setTransactions,
    loading,
    error,
    addTransaction,
    refetch: fetchTransactions,
    isReady: !loading,
  };
}
