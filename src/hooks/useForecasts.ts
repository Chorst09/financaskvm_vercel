"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import type { ForecastItem, ForecastItemFormData } from '@/lib/types';
import { useUserLocalStorage } from './use-user-local-storage';
import { v4 as uuidv4 } from 'uuid';
import { forecastCalendarMonth, forecastMonthKey } from '@/lib/forecast-analysis';
import { addMonths, startOfMonth } from 'date-fns';

const FORECAST_ITEMS_STORAGE_KEY = 'financasZenForecastItems';

const sortForecastItemsByDateDesc = (items: ForecastItem[]) =>
  [...items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

type UseForecastsReturn = {
  forecastItems: ForecastItem[];
  loading: boolean;
  addForecastItem: (data: ForecastItemFormData) => Promise<void>;
  updateForecastItem: (data: ForecastItem) => Promise<void>;
  deleteForecastItem: (itemId: string, deleteAllRelated?: boolean) => Promise<void>;
  getForecastItemById: (itemId: string) => ForecastItem | undefined;
  getForecastTotalsForMonth: (targetDate?: Date) => { forecastedIncome: number; forecastedExpenses: number; };
  getOverallForecastTotals: () => { totalForecastedIncome: number; totalForecastedExpenses: number; };
  syncFromDatabase: () => Promise<void>;
};

type UseForecastsBackupReturn = {
  forecastItems: ForecastItem[];
  setForecastItems: (value: ForecastItem[] | ((val: ForecastItem[]) => ForecastItem[])) => void;
  isReady: boolean;
};

export function useForecasts(isBackupInstance: true): UseForecastsBackupReturn;
export function useForecasts(isBackupInstance?: false): UseForecastsReturn;
export function useForecasts(isBackupInstance = false): UseForecastsReturn | UseForecastsBackupReturn {
  const [storedForecastItems, setStoredForecastItems, isReady] = useUserLocalStorage<ForecastItem[]>(
    FORECAST_ITEMS_STORAGE_KEY,
    []
  );

  const [internalForecastItems, setInternalForecastItems] = useState<ForecastItem[]>([]);
  const [syncing, setSyncing] = useState(false);
  const syncingRef = useRef(false);
  const syncQueuedRef = useRef(false);

  // Função para sincronizar do banco
  const syncFromDatabase = useCallback(async (silent = false) => {
    if (syncingRef.current) {
      syncQueuedRef.current = true;
      return;
    }
    
    try {
      syncingRef.current = true;
      if (!silent) setSyncing(true);
      const response = await fetch('/api/forecast-items');
      
      if (!response.ok) throw new Error('Falha ao carregar previsoes');
      if (response.ok) {
        const data = await response.json();
        const items = Array.isArray(data) ? data : [];
        
        // Setar diretamente no internalForecastItems sem passar pelo localStorage
        const normalized = items
          .filter((item: any) => item && typeof item.id === 'string' && typeof item.date === 'string')
          .map((item: any) => ({
            ...item,
            date: item.date, // manter data original do banco
            dueDate: item.dueDate ? new Date(item.dueDate).toISOString() : undefined,
            isFixed: item.isFixed === true || item.isFixed === 1,
            amount: Number(item.amount) || 0,
          }))
          .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        setInternalForecastItems(normalized);
        setStoredForecastItems(normalized); // também salvar no localStorage para backup
        console.log(`✅ Sincronizados ${normalized.length} itens de previsão do banco`);
      }
    } catch (error) {
      console.error('Erro ao sincronizar previsões:', error);
      throw error;
    } finally {
      syncingRef.current = false;
      setSyncing(false);
      if (syncQueuedRef.current) {
        syncQueuedRef.current = false;
        void syncFromDatabaseRef.current(true).catch(console.error);
      }
    }
  }, [setStoredForecastItems]);

  // Mantém a referência mais recente disponível para os listeners de eventos.
  const syncFromDatabaseRef = useRef(syncFromDatabase);
  useEffect(() => {
    syncFromDatabaseRef.current = syncFromDatabase;
  }, [syncFromDatabase]);

  // Sincronizar automaticamente sempre que carregar (banco é a fonte de verdade)
  useEffect(() => {
    if (isReady && !syncing) {
      console.log('📊 Sincronizando previsões do banco...');
      void syncFromDatabase().catch(console.error);
    }
  }, [isReady]); // eslint-disable-line react-hooks/exhaustive-deps

  // Revalidar do banco quando qualquer instância alterar previsões.
  useEffect(() => {
    if (!isReady) return;

    const handleForecastsUpdated = () => {
      void syncFromDatabaseRef.current(true).catch(console.error);
    };

    window.addEventListener('forecastsUpdated', handleForecastsUpdated);

    return () => {
      window.removeEventListener('forecastsUpdated', handleForecastsUpdated);
    };
  }, [isReady]);

  useEffect(() => {
    // Só processar storedForecastItems se internalForecastItems estiver vazio
    // (evita sobrescrever dados já carregados do banco)
    if (internalForecastItems.length > 0) return;
    
    if (Array.isArray(storedForecastItems) && storedForecastItems.length > 0) {
      const validAndNormalizedItems = storedForecastItems
        .reduce<ForecastItem[]>((acc, item) => {
          if (
            item &&
            typeof item.id === 'string' &&
            typeof item.description === 'string' &&
            typeof item.amount === 'number' &&
            (item.type === 'income' || item.type === 'expense') &&
            typeof item.category === 'string' &&
            typeof item.date === 'string' &&
            (item.explicitBankName === undefined || typeof item.explicitBankName === 'string') &&
            (item.creditCardId === undefined || typeof item.creditCardId === 'string') &&
            (item.bankAccountId === undefined || typeof item.bankAccountId === 'string') &&
            (item.installmentId === undefined || typeof item.installmentId === 'string') &&
            (item.currentInstallment === undefined || typeof item.currentInstallment === 'number') &&
            (item.totalInstallments === undefined || typeof item.totalInstallments === 'number')
          ) {
            const dateObj = new Date(item.date);
            if (!isNaN(dateObj.getTime())) {
              // Preservar a data original do banco (já está no início do mês em UTC)
              // Não usar startOfMonth pois causa problemas de timezone
              acc.push({
                ...item,
                date: item.date, // manter data original do banco
                dueDate: item.dueDate ? new Date(item.dueDate).toISOString() : undefined,
                isFixed: typeof item.isFixed === 'boolean' ? item.isFixed : false,
              });
            }
          }
          return acc;
        }, [])
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      setInternalForecastItems(validAndNormalizedItems);
    }
  }, [storedForecastItems, internalForecastItems.length]);

  const buildRecurringDueDateForMonth = useCallback((monthDate: Date, originalDueDateIso?: string) => {
    if (!originalDueDateIso) return undefined;

    const original = new Date(originalDueDateIso);
    if (Number.isNaN(original.getTime())) return undefined;

    // Keep the same day-of-month across months, clamped to the month's last day (e.g. 31 -> 30/28).
    const dueDay = original.getUTCDate();
    const year = monthDate.getUTCFullYear();
    const month = monthDate.getUTCMonth();
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const day = Math.min(dueDay, lastDay);

    return new Date(Date.UTC(year, month, day)).toISOString();
  }, []);

  const addForecastItem = useCallback(
    async (itemData: ForecastItemFormData) => {
      let newItems: ForecastItem[] = [];
      if (itemData.isInstallment && itemData.currentInstallment && itemData.totalInstallments) {
        const installmentId = uuidv4();
        const firstInstallmentDate = forecastCalendarMonth(itemData.date);

        for (let i = itemData.currentInstallment; i <= itemData.totalInstallments; i++) {
            const monthOffset = i - itemData.currentInstallment;
            const installmentDate = addMonths(firstInstallmentDate, monthOffset);
            const installmentDueDate = itemData.dueDate
              ? addMonths(new Date(itemData.dueDate), monthOffset).toISOString()
              : undefined;

            newItems.push({
                id: uuidv4(),
                description: itemData.description,
                amount: itemData.amount,
                type: itemData.type,
                category: itemData.category,
                date: installmentDate.toISOString(),
                dueDate: installmentDueDate,
                creditCardId: itemData.creditCardId && itemData.creditCardId !== 'NO_CARD_SELECTED' ? itemData.creditCardId : undefined,
                explicitBankName: (!itemData.creditCardId || itemData.creditCardId === 'NO_CARD_SELECTED') ? itemData.explicitBankName : undefined,
                bankAccountId: itemData.bankAccountId,
                isFixed: false,
                installmentId: installmentId,
                currentInstallment: i,
                totalInstallments: itemData.totalInstallments,
            });
        }
      } else if (itemData.isRecurring && itemData.recurringMonths) {
        const firstDate = forecastCalendarMonth(itemData.date);

        for (let i = 0; i < itemData.recurringMonths; i++) {
            const recurringDate = addMonths(firstDate, i);

            newItems.push({
                id: uuidv4(),
                description: itemData.description,
                amount: Number(itemData.amount),
                type: itemData.type,
                category: itemData.category,
                date: recurringDate.toISOString(),
                dueDate: buildRecurringDueDateForMonth(recurringDate, itemData.dueDate),
                creditCardId: itemData.creditCardId && itemData.creditCardId !== 'NO_CARD_SELECTED' ? itemData.creditCardId : undefined,
                explicitBankName: (!itemData.creditCardId || itemData.creditCardId === 'NO_CARD_SELECTED') ? itemData.explicitBankName : undefined,
                bankAccountId: itemData.bankAccountId,
                isFixed: itemData.type === 'expense' ? (itemData.isFixed ?? false) : false,
            });
        }
      } else {
        newItems.push({
          id: uuidv4(),
          description: itemData.description,
          amount: Number(itemData.amount),
          type: itemData.type,
          category: itemData.category,
          date: forecastCalendarMonth(itemData.date).toISOString(),
          dueDate: itemData.dueDate,
          creditCardId: itemData.creditCardId && itemData.creditCardId !== 'NO_CARD_SELECTED' ? itemData.creditCardId : undefined,
          explicitBankName: (!itemData.creditCardId || itemData.creditCardId === 'NO_CARD_SELECTED') ? itemData.explicitBankName : undefined,
          bankAccountId: itemData.bankAccountId,
          isFixed: itemData.type === 'expense' ? (itemData.isFixed ?? false) : false,
        });
      }
      
      // Atualizar a UI imediatamente e manter o localStorage como backup.
      const addItemsToState = (prev: ForecastItem[]) => sortForecastItemsByDateDesc([...prev, ...newItems]);
      setStoredForecastItems(addItemsToState);
      setInternalForecastItems(addItemsToState);
      
      // Salvar no banco de dados e só então notificar os demais consumidores,
      // garantindo que a revalidação leia os dados já persistidos.
      try {
        for (const item of newItems) {
          const response = await fetch('/api/forecast-items', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item),
          });
          if (!response.ok) throw new Error('Nao foi possivel salvar a previsao');
        }
        console.log(`✅ ${newItems.length} previsão(ões) salva(s) no banco`);
      } catch (error) {
        console.error('Erro ao salvar previsões no banco:', error);
        throw error;
      } finally {
        window.dispatchEvent(new CustomEvent('forecastsUpdated'));
      }
    },
    [setStoredForecastItems, buildRecurringDueDateForMonth]
  );

  const updateForecastItem = useCallback(
    async (updatedItemData: ForecastItem) => {
      console.log('🔄 [useForecasts] updateForecastItem chamado com:', updatedItemData);
      
      // Verificar se há mudanças na data de vencimento ou cartão/banco
      const originalItem = internalForecastItems.find(item => item.id === updatedItemData.id);
      
      if (!originalItem) {
        console.error('❌ [useForecasts] Item original não encontrado:', updatedItemData.id);
        return;
      }

      console.log('📋 [useForecasts] Item original:', originalItem);

      const dateChanged = forecastMonthKey(originalItem.date) !== forecastMonthKey(updatedItemData.date);
      const dueDateChanged = originalItem.dueDate !== updatedItemData.dueDate;
      const creditCardChanged = originalItem.creditCardId !== updatedItemData.creditCardId;
      const bankAccountChanged = originalItem.bankAccountId !== updatedItemData.bankAccountId;
      const explicitBankNameChanged = originalItem.explicitBankName !== updatedItemData.explicitBankName;

      // Se houve mudança em data, dueDate ou cartão/banco E é um item recorrente/parcelado
      const isRecurringOrInstallment = originalItem.installmentId || 
        internalForecastItems.some(item => 
          item.id !== originalItem.id &&
          item.description === originalItem.description &&
          item.category === originalItem.category &&
          item.type === originalItem.type
        );

      if ((dateChanged || dueDateChanged || creditCardChanged || bankAccountChanged || explicitBankNameChanged) && isRecurringOrInstallment) {
        // Atualizar este item e todos os meses seguintes com as mesmas características
        const itemsToUpdate = internalForecastItems.filter(item => {
          // Se é parcelado, atualizar todas as parcelas futuras
          if (originalItem.installmentId && item.installmentId === originalItem.installmentId) {
            const itemDate = new Date(item.date);
            const originalDate = new Date(originalItem.date);
            return itemDate >= originalDate;
          }
          
          // Se é recorrente (mesma descrição, categoria, tipo), atualizar futuras
          if (item.description === originalItem.description &&
              item.category === originalItem.category &&
              item.type === originalItem.type) {
            const itemDate = new Date(item.date);
            const originalDate = new Date(originalItem.date);
            return itemDate >= originalDate;
          }
          
          return false;
        });

        // Calcular diferença de meses se a data mudou
        const monthsDiff = dateChanged ? 
          (forecastCalendarMonth(updatedItemData.date).getMonth() - forecastCalendarMonth(originalItem.date).getMonth()) +
          (12 * (forecastCalendarMonth(updatedItemData.date).getFullYear() - forecastCalendarMonth(originalItem.date).getFullYear()))
          : 0;

        const applyRecurringUpdate = (prev: ForecastItem[]) =>
          sortForecastItemsByDateDesc(
            prev.map(item => {
              const shouldUpdate = itemsToUpdate.some(u => u.id === item.id);
              
              if (shouldUpdate) {
                // Se a data mudou, ajustar o mês da parcela
                const newDate = dateChanged ? 
                  addMonths(forecastCalendarMonth(item.date), monthsDiff).toISOString() :
                  item.date;
                
                return {
                  ...item,
                  date: newDate,
                  amount: Number(updatedItemData.amount),
                  dueDate: dueDateChanged ? buildRecurringDueDateForMonth(new Date(newDate), updatedItemData.dueDate) : item.dueDate,
                  creditCardId: creditCardChanged ? updatedItemData.creditCardId : item.creditCardId,
                  bankAccountId: bankAccountChanged ? updatedItemData.bankAccountId : item.bankAccountId,
                  explicitBankName: explicitBankNameChanged ? updatedItemData.explicitBankName : item.explicitBankName,
                  isFixed: updatedItemData.type === 'expense' ? (updatedItemData.isFixed ?? false) : false,
                };
              }
              
              return item;
            })
          );

        setStoredForecastItems(applyRecurringUpdate);
        setInternalForecastItems(applyRecurringUpdate);

        // Atualizar no banco de dados
        try {
          console.log(`🔄 [useForecasts] Atualizando ${itemsToUpdate.length} itens no banco...`);
          for (const item of itemsToUpdate) {
            // Se a data mudou, ajustar o mês da parcela
            const newDate = dateChanged ? 
              addMonths(forecastCalendarMonth(item.date), monthsDiff).toISOString() :
              item.date;
            
            const updatedItem = {
              ...item,
              date: newDate,
              amount: Number(updatedItemData.amount),
              dueDate: dueDateChanged ? buildRecurringDueDateForMonth(new Date(newDate), updatedItemData.dueDate) : item.dueDate,
              creditCardId: creditCardChanged ? updatedItemData.creditCardId : item.creditCardId,
              bankAccountId: bankAccountChanged ? updatedItemData.bankAccountId : item.bankAccountId,
              explicitBankName: explicitBankNameChanged ? updatedItemData.explicitBankName : item.explicitBankName,
              isFixed: updatedItemData.type === 'expense' ? (updatedItemData.isFixed ?? false) : false,
            };

            const response = await fetch(`/api/forecast-items/${item.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(updatedItem),
            });
            if (!response.ok) throw new Error('Nao foi possivel atualizar a previsao');
            console.log(`✅ [useForecasts] Item ${item.id} atualizado`);
          }
          console.log(`✅ ${itemsToUpdate.length} previsão(ões) atualizada(s) no banco (incluindo meses seguintes)`);
        } catch (error) {
          console.error('❌ [useForecasts] Erro ao atualizar previsões no banco:', error);
          window.dispatchEvent(new CustomEvent('forecastsUpdated'));
          throw error;
        }
      } else {
        // Atualizar apenas este item
        const applySingleUpdate = (prev: ForecastItem[]) =>
          sortForecastItemsByDateDesc(
            prev.map(item =>
              item.id === updatedItemData.id 
              ? { 
                  ...updatedItemData, 
                  amount: Number(updatedItemData.amount), 
                  date: forecastCalendarMonth(updatedItemData.date).toISOString(),
                  dueDate: updatedItemData.dueDate ? new Date(updatedItemData.dueDate).toISOString() : undefined,
                  creditCardId: updatedItemData.creditCardId ? updatedItemData.creditCardId : undefined,
                  explicitBankName: updatedItemData.creditCardId ? undefined : updatedItemData.explicitBankName,
                  bankAccountId: updatedItemData.bankAccountId,
                  isFixed: updatedItemData.type === 'expense' ? (updatedItemData.isFixed ?? false) : false,
                } 
              : item
            )
          );

        setStoredForecastItems(applySingleUpdate);
        setInternalForecastItems(applySingleUpdate);
        
        // Atualizar no banco de dados
        try {
          const response = await fetch(`/api/forecast-items/${updatedItemData.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedItemData),
          });
          if (!response.ok) throw new Error('Nao foi possivel atualizar a previsao');
          console.log('✅ Previsão atualizada no banco');
        } catch (error) {
          console.error('❌ Erro ao atualizar previsão no banco:', error);
          window.dispatchEvent(new CustomEvent('forecastsUpdated'));
          throw error;
        }
      }
      
      // Disparar evento para sincronizar alertas
      window.dispatchEvent(new CustomEvent('forecastsUpdated'));
    },
    [setStoredForecastItems, internalForecastItems, buildRecurringDueDateForMonth]
  );

  const deleteForecastItem = useCallback(
    async (itemId: string, deleteAllRelated: boolean = false) => {
      const itemToDelete = internalForecastItems.find(item => item.id === itemId);
      if (!itemToDelete) return;

      const removeItemsFromState = (prev: ForecastItem[]) => {
        if (deleteAllRelated && itemToDelete.installmentId) {
          return prev.filter(item => 
              item.installmentId !== itemToDelete.installmentId || 
              (item.installmentId === itemToDelete.installmentId && (item.currentInstallment ?? 0) < (itemToDelete.currentInstallment ?? 0))
          );
        } else {
          return prev.filter(item => item.id !== itemId);
        }
      };

      setStoredForecastItems(removeItemsFromState);
      setInternalForecastItems(removeItemsFromState);
      
      // Persistir exclusão no banco sem bloquear a UI
      const params = new URLSearchParams();
      if (deleteAllRelated) {
        params.set('deleteAllRelated', 'true');
      }

      const query = params.toString();
      const endpoint = query
        ? `/api/forecast-items/${itemId}?${query}`
        : `/api/forecast-items/${itemId}`;

      await fetch(endpoint, { method: 'DELETE' })
        .then(async (response) => {
          if (!response.ok) {
            throw new Error(await response.text());
          }
        })
        .catch((error) => {
          console.error('Erro ao excluir previsão no banco:', error);
          throw error;
        })
        .finally(() => {
          // Notificar após a persistência para revalidar os demais consumidores.
          window.dispatchEvent(new CustomEvent('forecastsUpdated'));
        });
    },
    [internalForecastItems, setStoredForecastItems]
  );

  const getForecastItemById = useCallback(
    (itemId: string) => {
      return internalForecastItems.find(item => item.id === itemId);
    },
    [internalForecastItems]
  );

  const getForecastTotalsForMonth = useCallback((targetDate: Date = new Date()) => {
    const targetKey = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}`;
    
    let forecastedIncome = 0;
    let forecastedExpenses = 0;

    internalForecastItems.forEach(item => {
      if (forecastMonthKey(item.date) === targetKey) {
        if (item.type === 'income') {
          forecastedIncome += item.amount;
        } else if (item.type === 'expense') {
          forecastedExpenses += Math.abs(item.amount); 
        }
      }
    });
    return { forecastedIncome, forecastedExpenses };
  }, [internalForecastItems]);

  const getOverallForecastTotals = useCallback(() => {
    let totalForecastedIncome = 0;
    let totalForecastedExpenses = 0;

    internalForecastItems.forEach(item => {
      if (item.type === 'income') {
        totalForecastedIncome += item.amount;
      } else if (item.type === 'expense') {
        totalForecastedExpenses += Math.abs(item.amount);
      }
    });
    return { totalForecastedIncome, totalForecastedExpenses };
  }, [internalForecastItems]);

  if (isBackupInstance) {
    return {
      forecastItems: storedForecastItems,
      setForecastItems: setStoredForecastItems,
      isReady,
    };
  }

  return {
    forecastItems: internalForecastItems,
    loading: !isReady || syncing,
    addForecastItem,
    updateForecastItem,
    deleteForecastItem,
    getForecastItemById,
    getForecastTotalsForMonth,
    getOverallForecastTotals,
    syncFromDatabase,
  };
}

    
