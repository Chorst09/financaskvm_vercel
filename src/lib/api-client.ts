/**
 * Cliente HTTP para comunicação com as APIs
 * Todas as requisições incluem autenticação automática via NextAuth
 */

import {
  normalizeDateParamForQuery,
  normalizeTransactionDateForUi,
  normalizeTransactionStatusForUi,
} from '@/lib/transaction-helpers';

interface ApiResponse<T> {
  data?: T;
  error?: string;
  details?: any;
}

async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(endpoint, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    const text = await response.text();
    let data: any = undefined;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = undefined;
      }
    }

    if (!response.ok) {
      return {
        error:
          data && typeof data === 'object' && typeof data.error === 'string'
            ? data.error
            : `Erro na requisição (${response.status})`,
        details:
          data && typeof data === 'object' && 'details' in data
            ? (data as any).details
            : text
              ? text.slice(0, 800)
              : undefined,
      };
    }

    // Resposta OK mas não veio JSON: mostrar trecho do body para facilitar debug.
    if (text && data === undefined) {
      return {
        error: 'Resposta inválida do servidor',
        details: text.slice(0, 800),
      };
    }

    return { data: data as T };
  } catch (error) {
    return {
      error: 'Erro ao conectar com o servidor',
      details:
        process.env.NODE_ENV !== 'production'
          ? error instanceof Error
            ? error.message
            : String(error)
          : undefined,
    };
  }
}

// ============================================
// AUTENTICAÇÃO
// ============================================

export async function registerUser(
  email: string,
  name: string,
  password: string
) {
  return apiCall('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, name, password }),
  });
}

// ============================================
// TRANSAÇÕES
// ============================================

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
  // 'paid' aparece em bases importadas/legadas; tratamos como equivalente a 'completed' em varias telas.
  status: 'pending' | 'completed' | 'cancelled' | 'paid';
  categoryId?: string;
  bankAccountId?: string;
  creditCardId?: string;
  category?: { id: string; name: string; color: string };
  bankAccount?: { id: string; name: string };
  creditCard?: { id: string; name: string };
}

export async function getTransactions(
  startDate?: string,
  endDate?: string,
  categoryId?: string
) {
  const normalizedStartDate = normalizeDateParamForQuery(startDate);
  const normalizedEndDate = normalizeDateParamForQuery(endDate);
  const params = new URLSearchParams();
  if (normalizedStartDate) params.append('startDate', normalizedStartDate);
  if (normalizedEndDate) params.append('endDate', normalizedEndDate);
  if (categoryId) params.append('categoryId', categoryId);

  const response = await apiCall<Transaction[]>(
    `/api/transactions?${params.toString()}`,
    { method: 'GET' }
  );

  if (!response.data) {
    return response;
  }

  return {
    data: response.data.map((transaction) => ({
      ...transaction,
      date: normalizeTransactionDateForUi(transaction.date),
      status: normalizeTransactionStatusForUi(transaction.status),
    })),
  };
}

export async function createTransaction(
  description: string,
  amount: number,
  type: 'income' | 'expense',
  date: string,
  categoryId?: string,
  categoryName?: string,
  bankAccountId?: string,
  creditCardId?: string,
  status: 'pending' | 'completed' | 'cancelled' = 'completed'
) {
  return apiCall<Transaction>('/api/transactions', {
    method: 'POST',
    body: JSON.stringify({
      description,
      amount,
      type,
      date,
      categoryId,
      categoryName,
      bankAccountId,
      creditCardId,
      status,
    }),
  });
}

export async function updateTransaction(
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
) {
  return apiCall<Transaction>(`/api/transactions/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteTransaction(id: string) {
  return apiCall<{ success: boolean; message: string }>(`/api/transactions/${id}`, {
    method: 'DELETE',
  });
}

export async function bulkCreateTransactions(transactions: Array<{
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
  categoryId?: string;
  bankAccountId?: string;
  creditCardId?: string;
  status?: 'pending' | 'completed' | 'cancelled';
}>) {
  return apiCall<{
    message: string;
    results: {
      total: number;
      success: number;
      failed: number;
      errors: string[];
    };
    transactions: Transaction[];
  }>('/api/transactions/bulk', {
    method: 'POST',
    body: JSON.stringify({ transactions }),
  });
}

// ============================================
// CONTAS BANCÁRIAS
// ============================================

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  agency?: string;
  accountType: 'checking' | 'savings' | 'investment' | 'other';
  balance: number;
  accountLimit?: number;
  logoKey?: string;
  photoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export async function getBankAccounts() {
  return apiCall<BankAccount[]>('/api/bank-accounts', {
    method: 'GET',
  });
}

export async function createBankAccount(
  name: string,
  accountNumber: string,
  accountType: 'corrente' | 'poupança' | 'investimento',
  balance: number = 0,
  agency?: string,
  accountLimit?: number,
  logoKey?: string,
  photoUrl?: string
) {
  return apiCall<BankAccount>('/api/bank-accounts', {
    method: 'POST',
    body: JSON.stringify({
      name,
      accountNumber,
      accountType,
      balance,
      agency,
      accountLimit,
      logoKey,
      photoUrl,
    }),
  });
}

// ============================================
// CARTÕES DE CRÉDITO
// ============================================

export interface CreditCard {
  id: string;
  name: string;
  bankName: string; // Alias para name
  cardNumber: string;
  cardFlag: string; // Alias para cardNumber
  limit: number;
  creditLimit: number; // Alias para limit
  currentBalance: number;
  dueDay: number;
  dueDateDay: number; // Alias para dueDay
  closingDay: number;
  logoKey?: string;
  photoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export async function getCreditCards() {
  return apiCall<CreditCard[]>('/api/credit-cards', {
    method: 'GET',
  });
}

export async function createCreditCard(
  bankName: string,
  cardFlag: string,
  limit: number,
  dueDay: number,
  closingDay: number,
  logoKey?: string,
  photoUrl?: string
) {
  return apiCall<CreditCard>('/api/credit-cards', {
    method: 'POST',
    body: JSON.stringify({
      name: bankName,
      cardNumber: cardFlag, // Usando cardFlag como identificador
      limit,
      dueDay,
      closingDay,
      logoKey,
      photoUrl,
    }),
  });
}

export async function updateCreditCard(
  id: string,
  data: {
    name?: string;
    cardNumber?: string;
    limit?: number;
    dueDay?: number;
    closingDay?: number;
    logoKey?: string;
    photoUrl?: string;
  }
) {
  return apiCall<CreditCard>(`/api/credit-cards/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteCreditCard(id: string) {
  return apiCall<{ success: boolean; message: string }>(`/api/credit-cards/${id}`, {
    method: 'DELETE',
  });
}

// ============================================
// CATEGORIAS
// ============================================

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

export async function getCategories(type?: 'income' | 'expense') {
  const params = new URLSearchParams();
  if (type) params.append('type', type);

  return apiCall<Category[]>(
    `/api/categories?${params.toString()}`,
    { method: 'GET' }
  );
}

export async function createCategory(
  name: string,
  type: 'income' | 'expense',
  color: string = '#3b82f6',
  icon: string = 'HelpCircle'
) {
  return apiCall<Category>('/api/categories', {
    method: 'POST',
    body: JSON.stringify({
      name,
      type,
      color,
      icon,
    }),
  });
}

export async function updateCategory(
  id: string,
  data: {
    name?: string;
    type?: 'income' | 'expense';
    color?: string;
    icon?: string;
  }
) {
  return apiCall<Category>(`/api/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteCategory(id: string) {
  return apiCall<{ success: boolean; message: string }>(`/api/categories/${id}`, {
    method: 'DELETE',
  });
}

// ============================================
// PREVISÕES (FORECAST ITEMS)
// ============================================

export interface ForecastItem {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  creditCardId?: string;
  explicitBankName?: string;
  bankAccountId?: string;
  isFixed?: boolean;
  installmentId?: string;
  currentInstallment?: number;
  totalInstallments?: number;
  createdAt: string;
  updatedAt: string;
}

export async function getForecastItems(
  startDate?: string,
  endDate?: string
) {
  const params = new URLSearchParams();
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);

  return apiCall<ForecastItem[]>(
    `/api/forecast-items?${params.toString()}`,
    { method: 'GET' }
  );
}

export async function createForecastItem(
  description: string,
  amount: number,
  type: 'income' | 'expense',
  category: string,
  date: string,
  creditCardId?: string,
  explicitBankName?: string,
  bankAccountId?: string,
  isFixed?: boolean,
  installmentId?: string,
  currentInstallment?: number,
  totalInstallments?: number,
  dueDate?: string
) {
  return apiCall<ForecastItem>('/api/forecast-items', {
    method: 'POST',
    body: JSON.stringify({
      description,
      amount,
      type,
      category,
      date,
      creditCardId,
      explicitBankName,
      bankAccountId,
      isFixed,
      installmentId,
      currentInstallment,
      totalInstallments,
      dueDate,
    }),
  });
}

export async function updateForecastItem(
  id: string,
  data: {
    description?: string;
    amount?: number;
    type?: 'income' | 'expense';
    category?: string;
    date?: string;
    creditCardId?: string;
    explicitBankName?: string;
    bankAccountId?: string;
    isFixed?: boolean;
    installmentId?: string;
    currentInstallment?: number;
    totalInstallments?: number;
    dueDate?: string;
  }
) {
  return apiCall<ForecastItem>(`/api/forecast-items/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteForecastItem(id: string, deleteAllRelated: boolean = false) {
  const params = new URLSearchParams();
  if (deleteAllRelated) params.append('deleteAllRelated', 'true');

  return apiCall<{ success: boolean }>(`/api/forecast-items/${id}?${params.toString()}`, {
    method: 'DELETE',
  });
}

// ============================================
// VEÍCULOS
// ============================================

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  licensePlate: string;
  plate?: string;
  color?: string;
  purchaseOdometer?: number;
  photoUrl?: string;
  logoKey?: string;
  createdAt: string;
  updatedAt: string;
}

export async function getVehicles() {
  return apiCall<Vehicle[]>('/api/vehicles', {
    method: 'GET',
  });
}

export async function createVehicle(
  name: string,
  brand: string,
  model: string,
  year: number,
  licensePlate: string,
  plate?: string,
  color?: string,
  purchaseOdometer?: number,
  photoUrl?: string,
  logoKey?: string
) {
  return apiCall<Vehicle>('/api/vehicles', {
    method: 'POST',
    body: JSON.stringify({
      name,
      brand,
      model,
      year,
      licensePlate,
      plate,
      color,
      purchaseOdometer,
      photoUrl,
      logoKey,
    }),
  });
}

export async function updateVehicle(
  id: string,
  data: {
    name?: string;
    brand?: string;
    model?: string;
    year?: number;
    licensePlate?: string;
    plate?: string;
    color?: string;
    purchaseOdometer?: number;
    photoUrl?: string;
    logoKey?: string;
  }
) {
  return apiCall<Vehicle>(`/api/vehicles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteVehicle(id: string) {
  return apiCall<{ success: boolean }>(`/api/vehicles/${id}`, {
    method: 'DELETE',
  });
}

// ============================================
// DESPESAS DE VEÍCULOS
// ============================================

export interface VehicleExpense {
  id: string;
  vehicleId: string;
  description: string;
  amount: number;
  type: 'fuel' | 'maintenance' | 'documents' | 'insurance' | 'other';
  date: string;
  odometer?: number;
  fuelType?: 'gasoline' | 'ethanol' | 'diesel';
  quantity?: number;
  pricePerLiter?: number;
  vehicle?: {
    id: string;
    name: string;
    brand: string;
    model: string;
    licensePlate: string;
  };
}

export async function getVehicleExpenses(
  vehicleId?: string,
  startDate?: string,
  endDate?: string
) {
  const params = new URLSearchParams();
  if (vehicleId) params.append('vehicleId', vehicleId);
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);

  return apiCall<VehicleExpense[]>(
    `/api/vehicle-expenses?${params.toString()}`,
    { method: 'GET' }
  );
}

export async function createVehicleExpense(
  vehicleId: string,
  description: string,
  amount: number,
  type: 'fuel' | 'maintenance' | 'documents' | 'insurance' | 'other',
  date: string,
  odometer?: number,
  fuelType?: 'gasoline' | 'ethanol' | 'diesel',
  quantity?: number,
  pricePerLiter?: number
) {
  return apiCall<VehicleExpense>('/api/vehicle-expenses', {
    method: 'POST',
    body: JSON.stringify({
      vehicleId,
      description,
      amount,
      type,
      date,
      odometer,
      fuelType,
      quantity,
      pricePerLiter,
    }),
  });
}

export async function updateVehicleExpense(
  id: string,
  data: {
    vehicleId?: string;
    description?: string;
    amount?: number;
    type?: 'fuel' | 'maintenance' | 'documents' | 'insurance' | 'other';
    date?: string;
    odometer?: number;
    fuelType?: 'gasoline' | 'ethanol' | 'diesel';
    quantity?: number;
    pricePerLiter?: number;
  }
) {
  return apiCall<VehicleExpense>(`/api/vehicle-expenses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteVehicleExpense(id: string) {
  return apiCall<{ success: boolean }>(`/api/vehicle-expenses/${id}`, {
    method: 'DELETE',
  });
}

// ============================================
// MANUTENÇÕES AGENDADAS
// ============================================

export interface ScheduledMaintenance {
  id: string;
  vehicleId: string;
  title: string;
  description?: string;
  date: string;
  type: 'maintenance' | 'inspection' | 'insurance';
  isCompleted: boolean;
  vehicle?: {
    id: string;
    name: string;
    brand: string;
    model: string;
    licensePlate: string;
  };
}

export async function getScheduledMaintenances(
  vehicleId?: string,
  startDate?: string,
  endDate?: string,
  isCompleted?: boolean
) {
  const params = new URLSearchParams();
  if (vehicleId) params.append('vehicleId', vehicleId);
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  if (isCompleted !== undefined) params.append('isCompleted', isCompleted.toString());

  return apiCall<ScheduledMaintenance[]>(
    `/api/scheduled-maintenances?${params.toString()}`,
    { method: 'GET' }
  );
}

export async function createScheduledMaintenance(
  vehicleId: string,
  title: string,
  description?: string,
  date?: string,
  type: 'maintenance' | 'inspection' | 'insurance' = 'maintenance',
  isCompleted: boolean = false
) {
  return apiCall<ScheduledMaintenance>('/api/scheduled-maintenances', {
    method: 'POST',
    body: JSON.stringify({
      vehicleId,
      title,
      description,
      date,
      type,
      isCompleted,
    }),
  });
}

export async function updateScheduledMaintenance(
  id: string,
  data: {
    vehicleId?: string;
    title?: string;
    description?: string;
    date?: string;
    type?: 'maintenance' | 'inspection' | 'insurance';
    isCompleted?: boolean;
  }
) {
  return apiCall<ScheduledMaintenance>(`/api/scheduled-maintenances/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteScheduledMaintenance(id: string) {
  return apiCall<{ success: boolean }>(`/api/scheduled-maintenances/${id}`, {
    method: 'DELETE',
  });
}

// ============================================
// METAS FINANCEIRAS
// ============================================

export type FinancialGoalStatus = 'active' | 'paused' | 'achieved' | 'cancelled';

export interface FinancialGoal {
  id: string;
  name: string;
  description?: string | null;
  targetAmount: number;
  currentAmount: number;
  startDate: string;
  deadline: string;
  category?: string;
  priority: number;
  status: FinancialGoalStatus;
  createdAt: string;
  updatedAt: string;
}

export async function getFinancialGoals() {
  return apiCall<FinancialGoal[]>('/api/financial-goals', {
    method: 'GET',
  });
}

export async function createFinancialGoal(data: {
  name: string;
  description?: string;
  targetAmount: number;
  currentAmount?: number;
  startDate: string;
  deadline: string;
  category?: string;
  priority?: number;
  status?: FinancialGoalStatus;
}) {
  return apiCall<FinancialGoal>('/api/financial-goals', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateFinancialGoal(
  id: string,
  data: {
    name?: string;
    description?: string;
    targetAmount?: number;
    startDate?: string;
    deadline?: string;
    category?: string;
    priority?: number;
    status?: FinancialGoalStatus;
  }
) {
  return apiCall<FinancialGoal>(`/api/financial-goals/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteFinancialGoal(id: string) {
  return apiCall<{ success: boolean }>(`/api/financial-goals/${id}`, {
    method: 'DELETE',
  });
}

export type FinancialGoalContributionType = 'contribution' | 'withdrawal';

export interface FinancialGoalContribution {
  id: string;
  userId: string;
  goalId: string;
  date: string;
  type: FinancialGoalContributionType;
  amount: number;
  description: string;
  createdAt: string;
  updatedAt: string;
  familyId?: string | null;
}

export async function getFinancialGoalContributions(goalId: string) {
  return apiCall<FinancialGoalContribution[]>(
    `/api/financial-goals/${goalId}/contributions`,
    { method: 'GET' }
  );
}

export async function getAllFinancialGoalContributions() {
  return apiCall<FinancialGoalContribution[]>(
    `/api/financial-goals/contributions`,
    { method: 'GET' }
  );
}

export async function createFinancialGoalContribution(
  goalId: string,
  data: {
    date: string;
    description: string;
    amount: number;
    type: FinancialGoalContributionType;
  }
) {
  return apiCall<{ contribution: FinancialGoalContribution; goal: FinancialGoal }>(
    `/api/financial-goals/${goalId}/contributions`,
    {
      method: 'POST',
      body: JSON.stringify(data),
    }
  );
}

export async function deleteFinancialGoalContribution(
  goalId: string,
  contributionId: string
) {
  return apiCall<{ success: boolean }>(
    `/api/financial-goals/${goalId}/contributions/${contributionId}`,
    { method: 'DELETE' }
  );
}

// ============================================
// PLANEJAMENTO FINANCEIRO (PLANOS / ORCAMENTOS)
// ============================================

export type FinancialPlanStatus = 'draft' | 'active' | 'archived';

export interface FinancialPlan {
  id: string;
  userId: string;
  name: string;
  startMonth: string; // YYYY-MM
  endMonth?: string | null; // YYYY-MM
  monthlySavingsTarget: number;
  status: FinancialPlanStatus;
  createdAt: string;
  updatedAt: string;
  familyId?: string | null;
}

export interface FinancialPlanBudget {
  id: string;
  userId: string;
  planId: string;
  month: string; // YYYY-MM
  categoryId: string;
  plannedAmount: number;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  familyId?: string | null;
  category?: Category;
}

export async function getFinancialPlans() {
  return apiCall<FinancialPlan[]>('/api/financial-plans', { method: 'GET' });
}

export async function createFinancialPlan(data: {
  name: string;
  startMonth: string;
  endMonth?: string;
  monthlySavingsTarget?: number;
  status?: FinancialPlanStatus;
}) {
  return apiCall<FinancialPlan>('/api/financial-plans', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateFinancialPlan(
  id: string,
  data: Partial<{
    name: string;
    startMonth: string;
    endMonth: string | null;
    monthlySavingsTarget: number;
    status: FinancialPlanStatus;
  }>
) {
  return apiCall<FinancialPlan>(`/api/financial-plans/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteFinancialPlan(id: string) {
  return apiCall<{ success: boolean }>(`/api/financial-plans/${id}`, {
    method: 'DELETE',
  });
}

export async function getFinancialPlanBudgets(planId: string, month?: string) {
  const params = new URLSearchParams();
  if (month) params.append('month', month);
  const query = params.toString();
  return apiCall<FinancialPlanBudget[]>(
    `/api/financial-plans/${planId}/budgets${query ? `?${query}` : ''}`,
    { method: 'GET' }
  );
}

export async function upsertFinancialPlanBudget(
  planId: string,
  data: {
    month: string;
    categoryId: string;
    plannedAmount: number;
    notes?: string;
  }
) {
  return apiCall<FinancialPlanBudget>(`/api/financial-plans/${planId}/budgets`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function deleteFinancialPlanBudget(planId: string, budgetId: string) {
  return apiCall<{ success: boolean }>(
    `/api/financial-plans/${planId}/budgets/${budgetId}`,
    { method: 'DELETE' }
  );
}

// ============================================
// PLANEJAMENTO FINANCEIRO FAMILIAR
// ============================================

export type FamilyRiskProfile = 'CONSERVADOR' | 'MODERADO' | 'ARROJADO';

export interface FamilyFinancialPlanning {
  id: string;
  userId: string;
  name: string;
  monthlyNetIncome: number;
  familyComposition: string;
  fixedExpenses: number;
  debts: string;
  objectives: string[];
  riskProfile: FamilyRiskProfile;
  report: any;
  createdAt: string;
  updatedAt: string;
  familyId?: string | null;
}

export async function getFamilyFinancialPlannings() {
  return apiCall<FamilyFinancialPlanning[]>('/api/family-financial-planning', {
    method: 'GET',
  });
}

export async function getFamilyFinancialPlanning(id: string) {
  return apiCall<FamilyFinancialPlanning>(`/api/family-financial-planning/${id}`, {
    method: 'GET',
  });
}

export async function createFamilyFinancialPlanning(data: {
  monthlyNetIncome: number;
  familyComposition: string;
  fixedExpenses: number;
  debts: string;
  objectives: string[];
  riskProfile: FamilyRiskProfile;
  name?: string;
}) {
  return apiCall<FamilyFinancialPlanning>('/api/family-financial-planning', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function createFamilyFinancialPlanningAuto(data?: {
  month?: string; // YYYY-MM
  monthsBack?: number; // 1..12 (transacoes)
  name?: string;
}) {
  return apiCall<FamilyFinancialPlanning>('/api/family-financial-planning/auto', {
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  });
}

export async function updateFamilyFinancialPlanning(
  id: string,
  data: {
    monthlyNetIncome: number;
    familyComposition: string;
    fixedExpenses: number;
    debts: string;
    objectives: string[];
    riskProfile: FamilyRiskProfile;
    name?: string;
  }
) {
  return apiCall<FamilyFinancialPlanning>(`/api/family-financial-planning/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteFamilyFinancialPlanning(id: string) {
  return apiCall<{ success: boolean }>(`/api/family-financial-planning/${id}`, {
    method: 'DELETE',
  });
}

// ============================================
// REFORMAS
// ============================================

export interface Renovation {
  id: string;
  name: string;
  description?: string;
  budget: number;
  spent: number;
  status: 'planning' | 'in_progress' | 'completed';
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export async function getRenovations(status?: string) {
  const params = new URLSearchParams();
  if (status) params.append('status', status);

  return apiCall<Renovation[]>(
    `/api/renovations?${params.toString()}`,
    { method: 'GET' }
  );
}

export async function createRenovation(
  name: string,
  budget: number,
  description?: string,
  status: 'planning' | 'in_progress' | 'completed' = 'planning',
  spent: number = 0,
  startDate?: string,
  endDate?: string
) {
  return apiCall<Renovation>('/api/renovations', {
    method: 'POST',
    body: JSON.stringify({
      name,
      description,
      budget,
      spent,
      status,
      startDate,
      endDate,
    }),
  });
}

export async function updateRenovation(
  id: string,
  data: {
    name?: string;
    description?: string;
    budget?: number;
    spent?: number;
    status?: 'planning' | 'in_progress' | 'completed';
    startDate?: string;
    endDate?: string;
  }
) {
  return apiCall<Renovation>(`/api/renovations/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteRenovation(id: string) {
  return apiCall<{ success: boolean }>(`/api/renovations/${id}`, {
    method: 'DELETE',
  });
}
