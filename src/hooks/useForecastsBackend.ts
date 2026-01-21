import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api-client-backend';
import { useSession } from 'next-auth/react';

export interface Forecast {
  id: string;
  userId: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: Date;
  dueDate?: Date | null;
  categoryId?: string | null;
  bankAccountId?: string | null;
  creditCardId?: string | null;
  status: 'pending' | 'completed' | 'cancelled';
  isRecurring: boolean;
  recurrenceType?: 'monthly' | 'weekly' | 'yearly' | null;
  recurrenceEnd?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export function useForecastsBackend() {
  const { data: session } = useSession();
  const [forecasts, setForecasts] = useState<Forecast[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchForecasts = async () => {
    if (!session?.user?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await apiClient.getForecasts();
      
      if (response.data) {
        // Convert date strings to Date objects
        const forecastsWithDates = response.data.map((forecast: any) => ({
          ...forecast,
          date: new Date(forecast.date),
          dueDate: forecast.dueDate ? new Date(forecast.dueDate) : null,
          recurrenceEnd: forecast.recurrenceEnd ? new Date(forecast.recurrenceEnd) : null,
          createdAt: new Date(forecast.createdAt),
          updatedAt: new Date(forecast.updatedAt),
        }));
        
        setForecasts(forecastsWithDates);
      }
    } catch (err) {
      console.error('Erro ao buscar previsões:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  const addForecast = async (forecastData: Omit<Forecast, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await apiClient.createForecast({
        ...forecastData,
        date: forecastData.date.toISOString(),
        dueDate: forecastData.dueDate?.toISOString(),
        recurrenceEnd: forecastData.recurrenceEnd?.toISOString(),
      });
      
      if (response.data) {
        const newForecast = {
          ...response.data,
          date: new Date(response.data.date),
          dueDate: response.data.dueDate ? new Date(response.data.dueDate) : null,
          recurrenceEnd: response.data.recurrenceEnd ? new Date(response.data.recurrenceEnd) : null,
          createdAt: new Date(response.data.createdAt),
          updatedAt: new Date(response.data.updatedAt),
        };
        
        setForecasts(prev => [...prev, newForecast]);
        return newForecast;
      }
    } catch (err) {
      console.error('Erro ao adicionar previsão:', err);
      throw err;
    }
  };

  const updateForecast = async (id: string, forecastData: Partial<Forecast>) => {
    try {
      const updateData = {
        ...forecastData,
        date: forecastData.date?.toISOString(),
        dueDate: forecastData.dueDate?.toISOString(),
        recurrenceEnd: forecastData.recurrenceEnd?.toISOString(),
      };
      
      const response = await apiClient.updateForecast(id, updateData);
      
      if (response.data) {
        const updatedForecast = {
          ...response.data,
          date: new Date(response.data.date),
          dueDate: response.data.dueDate ? new Date(response.data.dueDate) : null,
          recurrenceEnd: response.data.recurrenceEnd ? new Date(response.data.recurrenceEnd) : null,
          createdAt: new Date(response.data.createdAt),
          updatedAt: new Date(response.data.updatedAt),
        };
        
        setForecasts(prev => 
          prev.map(forecast => 
            forecast.id === id ? { ...forecast, ...updatedForecast } : forecast
          )
        );
        return updatedForecast;
      }
    } catch (err) {
      console.error('Erro ao atualizar previsão:', err);
      throw err;
    }
  };

  const deleteForecast = async (id: string) => {
    try {
      await apiClient.deleteForecast(id);
      setForecasts(prev => prev.filter(forecast => forecast.id !== id));
    } catch (err) {
      console.error('Erro ao excluir previsão:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchForecasts();
  }, [session?.user?.id]);

  return {
    forecasts,
    loading,
    error,
    addForecast,
    updateForecast,
    deleteForecast,
    refetch: fetchForecasts,
  };
}