import { useState, useEffect, useCallback } from 'react';
import {
  getBankAccounts,
  createBankAccount,
  BankAccount,
} from '@/lib/api-client';

interface BalanceInfo {
  accountId: string;
  currentBalance: number;
  projectedBalance: number;
  pendingTransactions: number;
  projectionDays: number;
  projectionDate: string;
  balanceChange: number;
}

export function useBankAccounts() {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    console.log('🔍 [useBankAccounts] Iniciando busca...');
    setLoading(true);
    setError(null);

    const result = await getBankAccounts();
    console.log('📥 [useBankAccounts] Resultado completo:', result);

    if (result.error) {
      console.error('❌ [useBankAccounts] Erro:', result.error);
      setError(result.error);
    } else if (result.data) {
      console.log('✅ [useBankAccounts] Dados recebidos:', result.data);
      setAccounts(result.data);
    } else {
      console.log('⚠️ [useBankAccounts] Nenhum dado retornado');
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  useEffect(() => {
    const handleTransactionsUpdated = () => {
      fetchAccounts();
    };

    window.addEventListener('transactionsUpdated', handleTransactionsUpdated);
    window.addEventListener('forecastsUpdated', handleTransactionsUpdated);

    return () => {
      window.removeEventListener('transactionsUpdated', handleTransactionsUpdated);
      window.removeEventListener('forecastsUpdated', handleTransactionsUpdated);
    };
  }, [fetchAccounts]);

  const addAccount = useCallback(
    async (
      name: string,
      accountNumber: string,
      accountType: 'corrente' | 'poupança' | 'investimento',
      balance?: number,
      agency?: string,
      accountLimit?: number,
      logoKey?: string,
      photoUrl?: string
    ) => {
      const result = await createBankAccount(
        name,
        accountNumber,
        accountType,
        balance,
        agency,
        accountLimit,
        logoKey,
        photoUrl
      );

      if (result.error) {
        setError(result.error);
        return false;
      }

      if (result.data) {
        setAccounts((prev) => [...prev, result.data!]);
      }

      return true;
    },
    []
  );

  const recalculateBalances = useCallback(
    async (accountId?: string) => {
      try {
        const response = await fetch('/api/bank-accounts/recalculate-balances', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ accountId }),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Erro ao recalcular saldos');
        }

        // Recarregar as contas para obter os saldos atualizados
        await fetchAccounts();

        return result;
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Erro ao recalcular saldos');
        throw error;
      }
    },
    [fetchAccounts]
  );

  const getBalanceInfo = useCallback(
    async (accountId: string, projectionDays: number = 30): Promise<BalanceInfo | null> => {
      try {
        const response = await fetch(
          `/api/bank-accounts/${accountId}/balance-info?projectionDays=${projectionDays}`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Erro ao buscar informações de saldo');
        }

        return result;
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Erro ao buscar informações de saldo');
        return null;
      }
    },
    []
  );

  return {
    accounts,
    loading,
    error,
    addAccount,
    refetch: fetchAccounts,
    recalculateBalances,
    getBalanceInfo,
  };
}
