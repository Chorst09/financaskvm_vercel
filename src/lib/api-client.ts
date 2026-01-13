/**
 * Cliente HTTP para comunicação com as APIs
 * Todas as requisições incluem autenticação automática via NextAuth
 */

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

    const data = await response.json();

    if (!response.ok) {
      return {
        error: data.error || 'Erro na requisição',
        details: data.details,
      };
    }

    return { data };
  } catch (error) {
    return {
      error: 'Erro ao conectar com o servidor',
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
  status: 'pending' | 'completed' | 'cancelled';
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
  const params = new URLSearchParams();
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  if (categoryId) params.append('categoryId', categoryId);

  return apiCall<Transaction[]>(
    `/api/transactions?${params.toString()}`,
    { method: 'GET' }
  );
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
  name: string;
  accountNumber: string;
  agency?: string;
  accountType: 'corrente' | 'poupança' | 'investimento';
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
  totalInstallments?: number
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
