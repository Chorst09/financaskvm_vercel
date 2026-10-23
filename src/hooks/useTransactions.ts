import { useState, useEffect, useCallback } from 'react';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  bulkCreateTransactions,
  Transaction,
} from '@/lib/api-client';

export function useTransactions(
  startDate?: string,
  endDate?: string,
  categoryId?: string,
  enabled: boolean = true
) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async (silent = false) => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    if (!silent) {
      setLoading(true);
    }
    setError(null);
    console.log('🔍 [useTransactions] Buscando transações...', { startDate, endDate });

    const result = await getTransactions(startDate, endDate, categoryId);
    console.log('📥 [useTransactions] Resultado:', result.error || `${result.data?.length} transações`);

    if (result.error) {
      setError(result.error);
      console.error('❌ [useTransactions] Erro:', result.error, result.details);
    } else if (result.data) {
      setTransactions(result.data);
      console.log('✅ [useTransactions] Transações carregadas:', result.data.length);
    }

    setLoading(false);
  }, [startDate, endDate, categoryId, enabled]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    const handleTransactionsUpdated = () => {
      fetchTransactions(true);
    };

    window.addEventListener('transactionsUpdated', handleTransactionsUpdated);

    return () => {
      window.removeEventListener('transactionsUpdated', handleTransactionsUpdated);
    };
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
        window.dispatchEvent(new CustomEvent('transactionsUpdated'));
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
        window.dispatchEvent(new CustomEvent('transactionsUpdated'));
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
      window.dispatchEvent(new CustomEvent('transactionsUpdated'));
      return true;
    },
    []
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
      const result = await bulkCreateTransactions(transactionsData);

      if (result.error) {
        setError(result.error);
        return { success: false, error: result.error };
      }

      if (result.data) {
        // Adicionar as transações criadas com sucesso à lista
        setTransactions((prev) => [...result.data!.transactions, ...prev]);
        window.dispatchEvent(new CustomEvent('transactionsUpdated'));
        
        return {
          success: true,
          results: result.data.results,
          transactions: result.data.transactions,
        };
      }

      return { success: false, error: 'Erro desconhecido' };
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
    addMultipleTransactions,
    refetch: fetchTransactions,
    isReady: !loading,
  };
}
