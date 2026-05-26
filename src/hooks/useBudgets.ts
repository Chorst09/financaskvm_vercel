// @ts-nocheck
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MonthlyBudget } from '@/lib/types';

// Estas funções da API precisariam ser criadas em `/api/planning/budgets`
const fetchMonthlyBudgets = async (year: number, month: number): Promise<MonthlyBudget[]> => {
  const response = await fetch(`/api/planning/budgets?year=${year}&month=${month}`);
  if (!response.ok) {
    throw new Error('Falha ao buscar orçamentos');
  }
  return response.json();
};

const createOrUpdateBudget = async (data: { planId: string; categoryId: string; month: string; plannedAmount: number }): Promise<any> => {
  const response = await fetch('/api/planning/budgets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('Falha ao salvar orçamento');
  }
  return response.json();
};

export function useBudgets(year: number, month: number) {
  const queryClient = useQueryClient();

  const { data: budgets, isLoading, error } = useQuery<MonthlyBudget[], Error>({
    queryKey: ['budgets', year, month],
    queryFn: () => fetchMonthlyBudgets(year, month),
  });

  const mutation = useMutation({
    mutationFn: createOrUpdateBudget,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets', year, month] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
    },
  });

  return {
    budgets,
    isLoading,
    error,
    setBudget: mutation.mutate,
    isSaving: mutation.isPending,
  };
}
