"use client";

import { useState, useEffect, useCallback } from 'react';
import {
  getForecastItems,
  createForecastItem,
  updateForecastItem,
  deleteForecastItem,
  ForecastItem,
} from '@/lib/api-client';
import { v4 as uuidv4 } from 'uuid';
import { addMonths, startOfMonth } from 'date-fns';

export interface ForecastItemFormData {
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  dueDate?: string;
  creditCardId?: string;
  explicitBankName?: string;
  bankAccountId?: string;
  isFixed?: boolean;
  // Campos para parcelamento
  isInstallment?: boolean;
  currentInstallment?: number;
  totalInstallments?: number;
  // Campos para recorrência
  isRecurring?: boolean;
  recurringMonths?: number;
}

export function useForecastsDB() {
  const [forecastItems, setForecastItems] = useState<ForecastItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const buildRecurringDueDateForMonth = useCallback((monthDate: Date, originalDueDateIso?: string) => {
    if (!originalDueDateIso) return undefined;

    const original = new Date(originalDueDateIso);
    if (Number.isNaN(original.getTime())) return undefined;

    const dueDay = original.getUTCDate();
    const year = monthDate.getUTCFullYear();
    const month = monthDate.getUTCMonth();
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const day = Math.min(dueDay, lastDay);

    return new Date(Date.UTC(year, month, day)).toISOString();
  }, []);

  const fetchForecastItems = useCallback(async () => {
    setLoading(true);
    setError(null);

    const result = await getForecastItems();

    if (result.error) {
      setError(result.error);
    } else if (result.data) {
      setForecastItems(result.data);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchForecastItems();
  }, [fetchForecastItems]);

  const addForecastItem = useCallback(async (itemData: ForecastItemFormData) => {
    try {
      console.log('🎯 [HOOK] addForecastItem chamado com:', {
        description: itemData.description,
        amount: itemData.amount,
        isInstallment: itemData.isInstallment,
        isRecurring: itemData.isRecurring,
        recurringMonths: itemData.recurringMonths,
        dueDate: itemData.dueDate,
        creditCardId: itemData.creditCardId,
      });

      if (itemData.isInstallment && itemData.currentInstallment && itemData.totalInstallments) {
        // Criar parcelas
        console.log('💳 [HOOK] Criando parcelas...');
        const installmentId = uuidv4();
        const firstInstallmentDate = startOfMonth(new Date(itemData.date));

        for (let i = itemData.currentInstallment; i <= itemData.totalInstallments; i++) {
          const monthOffset = i - itemData.currentInstallment;
          const installmentDate = addMonths(firstInstallmentDate, monthOffset);
          const installmentDueDate = itemData.dueDate
            ? addMonths(new Date(itemData.dueDate), monthOffset).toISOString()
            : undefined;

          await createForecastItem(
            itemData.description,
            itemData.amount,
            itemData.type,
            itemData.category,
            installmentDate.toISOString(),
            itemData.creditCardId,
            itemData.explicitBankName,
            itemData.bankAccountId,
            false, // Parcelas não são fixas
            installmentId,
            i,
            itemData.totalInstallments,
            installmentDueDate
          );
        }
      } else if (itemData.isRecurring && itemData.recurringMonths) {
        // Criar recorrências
        console.log('🔄 [HOOK] Criando recorrências para', itemData.recurringMonths, 'meses');
        console.log('📋 [HOOK] Dados completos:', {
          description: itemData.description,
          amount: itemData.amount,
          dueDate: itemData.dueDate,
          creditCardId: itemData.creditCardId,
          explicitBankName: itemData.explicitBankName,
          bankAccountId: itemData.bankAccountId,
          isFixed: itemData.isFixed,
        });
        
        const firstDate = startOfMonth(new Date(itemData.date));

        for (let i = 0; i < itemData.recurringMonths; i++) {
          const recurringDate = addMonths(firstDate, i);
          
          // Calcular a data de vencimento para cada mês recorrente
          const recurringDueDate = buildRecurringDueDateForMonth(recurringDate, itemData.dueDate);
          if (recurringDueDate) {
            console.log(`📅 [HOOK] Mês ${i + 1}: Data=${recurringDate.toISOString()}, Vencimento=${recurringDueDate}, Cartão=${itemData.creditCardId}, Valor=${itemData.amount}`);
          } else {
            console.log(`⚠️ [HOOK] Mês ${i + 1}: Sem dueDate definido`);
          }

          await createForecastItem(
            itemData.description,
            itemData.amount,
            itemData.type,
            itemData.category,
            recurringDate.toISOString(),
            itemData.creditCardId,
            itemData.explicitBankName,
            itemData.bankAccountId,
            itemData.type === 'expense' ? (itemData.isFixed ?? false) : false,
            undefined, // installmentId
            undefined, // currentInstallment
            undefined, // totalInstallments
            recurringDueDate // dueDate
          );
        }
        console.log('✅ [HOOK] Recorrências criadas com sucesso');
      } else {
        // Criar item único
        console.log('📝 [HOOK] Criando item único');
        await createForecastItem(
          itemData.description,
          itemData.amount,
          itemData.type,
          itemData.category,
          startOfMonth(new Date(itemData.date)).toISOString(),
          itemData.creditCardId,
          itemData.explicitBankName,
          itemData.bankAccountId,
          itemData.type === 'expense' ? (itemData.isFixed ?? false) : false
        );
      }

      // Recarregar dados
      await fetchForecastItems();
    } catch (error) {
      console.error('Erro ao adicionar previsão:', error);
      setError('Erro ao adicionar previsão');
    }
  }, [fetchForecastItems, buildRecurringDueDateForMonth]);

  const updateForecastItemData = useCallback(async (updatedItemData: ForecastItem) => {
    try {
      const result = await updateForecastItem(updatedItemData.id, {
        description: updatedItemData.description,
        amount: updatedItemData.amount,
        type: updatedItemData.type,
        category: updatedItemData.category,
        date: startOfMonth(new Date(updatedItemData.date)).toISOString(),
        creditCardId: updatedItemData.creditCardId,
        explicitBankName: updatedItemData.explicitBankName,
        bankAccountId: updatedItemData.bankAccountId,
        isFixed: updatedItemData.type === 'expense' ? (updatedItemData.isFixed ?? false) : false,
      });

      if (result.error) {
        setError(result.error);
      } else {
        // Recarregar dados
        await fetchForecastItems();
      }
    } catch (error) {
      console.error('Erro ao atualizar previsão:', error);
      setError('Erro ao atualizar previsão');
    }
  }, [fetchForecastItems]);

  const deleteForecastItemData = useCallback(async (itemId: string, deleteAllRelated: boolean = false) => {
    try {
      const result = await deleteForecastItem(itemId, deleteAllRelated);

      if (result.error) {
        setError(result.error);
      } else {
        // Recarregar dados
        await fetchForecastItems();
      }
    } catch (error) {
      console.error('Erro ao excluir previsão:', error);
      setError('Erro ao excluir previsão');
    }
  }, [fetchForecastItems]);

  const getForecastItemById = useCallback((itemId: string) => {
    return forecastItems.find(item => item.id === itemId);
  }, [forecastItems]);

  const getForecastTotalsForMonth = useCallback((targetDate: Date = new Date()) => {
    const targetMonthStartISO = startOfMonth(targetDate).toISOString();
    let forecastedIncome = 0;
    let forecastedExpenses = 0;

    forecastItems.forEach(item => {
      if (item.date === targetMonthStartISO) {
        if (item.type === 'income') {
          forecastedIncome += item.amount;
        } else if (item.type === 'expense') {
          forecastedExpenses += Math.abs(item.amount);
        }
      }
    });

    return { forecastedIncome, forecastedExpenses };
  }, [forecastItems]);

  const getOverallForecastTotals = useCallback(() => {
    let totalForecastedIncome = 0;
    let totalForecastedExpenses = 0;

    forecastItems.forEach(item => {
      if (item.type === 'income') {
        totalForecastedIncome += item.amount;
      } else if (item.type === 'expense') {
        totalForecastedExpenses += Math.abs(item.amount);
      }
    });

    return { totalForecastedIncome, totalForecastedExpenses };
  }, [forecastItems]);

  return {
    forecastItems,
    loading,
    error,
    addForecastItem,
    updateForecastItem: updateForecastItemData,
    deleteForecastItem: deleteForecastItemData,
    getForecastItemById,
    getForecastTotalsForMonth,
    getOverallForecastTotals,
    refetch: fetchForecastItems,
  };
}
