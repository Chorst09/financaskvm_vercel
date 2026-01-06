import { useState, useEffect, useCallback } from 'react';
import {
  getBankAccounts,
  createBankAccount,
  BankAccount,
} from '@/lib/api-client';

export function useBankAccounts() {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    setError(null);

    const result = await getBankAccounts();

    if (result.error) {
      setError(result.error);
    } else if (result.data) {
      setAccounts(result.data);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAccounts();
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

  return {
    accounts,
    loading,
    error,
    addAccount,
    refetch: fetchAccounts,
  };
}
