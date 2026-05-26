// @ts-nocheck
import { getSession } from 'next-auth/react';

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  private async getAuthHeaders(): Promise<HeadersInit> {
    const session = await getSession();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (session?.user?.token) {
      headers.Authorization = `Bearer ${session.user.token}`;
    }

    return headers;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}/api/v1${endpoint}`;
    const headers = await this.getAuthHeaders();

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  // Auth endpoints
  async login(email: string, password: string): Promise<ApiResponse<{ user: any; token: string }>> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async getCurrentUser(): Promise<ApiResponse<any>> {
    return this.request('/auth/me');
  }

  // Vehicle endpoints
  async getVehicles(): Promise<ApiResponse<any[]>> {
    return this.request('/vehicles');
  }

  async getVehicle(id: string): Promise<ApiResponse<any>> {
    return this.request(`/vehicles/${id}`);
  }

  async createVehicle(data: any): Promise<ApiResponse<any>> {
    return this.request('/vehicles', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateVehicle(id: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/vehicles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteVehicle(id: string): Promise<ApiResponse<void>> {
    return this.request(`/vehicles/${id}`, {
      method: 'DELETE',
    });
  }

  // Forecast endpoints
  async getForecasts(): Promise<ApiResponse<any[]>> {
    return this.request('/forecasts');
  }

  async getForecast(id: string): Promise<ApiResponse<any>> {
    return this.request(`/forecasts/${id}`);
  }

  async createForecast(data: any): Promise<ApiResponse<any>> {
    return this.request('/forecasts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateForecast(id: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/forecasts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteForecast(id: string): Promise<ApiResponse<void>> {
    return this.request(`/forecasts/${id}`, {
      method: 'DELETE',
    });
  }

  // Bank Account endpoints
  async getBankAccounts(): Promise<ApiResponse<any[]>> {
    return this.request('/bank-accounts');
  }

  async getBankAccount(id: string): Promise<ApiResponse<any>> {
    return this.request(`/bank-accounts/${id}`);
  }

  async createBankAccount(data: any): Promise<ApiResponse<any>> {
    return this.request('/bank-accounts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateBankAccount(id: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/bank-accounts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteBankAccount(id: string): Promise<ApiResponse<void>> {
    return this.request(`/bank-accounts/${id}`, {
      method: 'DELETE',
    });
  }

  async recalculateBankAccountBalances(): Promise<ApiResponse<{ updated: number }>> {
    return this.request('/bank-accounts/recalculate-balances', {
      method: 'POST',
    });
  }

  // Category endpoints
  async getCategories(type?: 'income' | 'expense'): Promise<ApiResponse<any[]>> {
    const query = type ? `?type=${type}` : '';
    return this.request(`/categories${query}`);
  }

  async getCategory(id: string): Promise<ApiResponse<any>> {
    return this.request(`/categories/${id}`);
  }

  async createCategory(data: any): Promise<ApiResponse<any>> {
    return this.request('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCategory(id: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCategory(id: string): Promise<ApiResponse<void>> {
    return this.request(`/categories/${id}`, {
      method: 'DELETE',
    });
  }
}

export const apiClient = new ApiClient();
export default apiClient;
// @ts-nocheck
