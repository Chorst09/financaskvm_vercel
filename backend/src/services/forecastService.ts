import { ForecastRepository } from '@/repositories/forecastRepository';
import { Forecast } from '@/types/api';
import { ApiError } from '@/middleware/errorHandler';

export class ForecastService {
  private forecastRepository: ForecastRepository;

  constructor() {
    this.forecastRepository = new ForecastRepository();
  }

  async getForecastsByUserId(userId: string): Promise<Forecast[]> {
    return this.forecastRepository.findByUserId(userId);
  }

  async getForecastById(id: string, userId: string): Promise<Forecast> {
    const forecast = await this.forecastRepository.findById(id, userId);
    
    if (!forecast) {
      const error = new Error('Previsão não encontrada') as ApiError;
      error.statusCode = 404;
      throw error;
    }

    return forecast;
  }

  async createForecast(data: {
    userId: string;
    description: string;
    amount: number;
    type: 'income' | 'expense';
    date: string;
    dueDate?: string;
    categoryId?: string;
    bankAccountId?: string;
    creditCardId?: string;
    status?: 'pending' | 'completed' | 'cancelled';
    isRecurring?: boolean;
    recurrenceType?: 'monthly' | 'weekly' | 'yearly';
    recurrenceEnd?: string;
  }): Promise<Forecast> {
    // Validate required fields
    if (!data.description || !data.amount || !data.type || !data.date) {
      const error = new Error('Campos obrigatórios: description, amount, type, date') as ApiError;
      error.statusCode = 400;
      throw error;
    }

    return this.forecastRepository.create(data);
  }

  async updateForecast(id: string, userId: string, data: Partial<Forecast>): Promise<Forecast> {
    // Check if forecast exists and belongs to user
    await this.getForecastById(id, userId);

    // Remove fields that shouldn't be updated
    const { id: _, userId: __, createdAt, updatedAt, ...updateData } = data;

    return this.forecastRepository.update(id, userId, updateData);
  }

  async deleteForecast(id: string, userId: string): Promise<void> {
    // Check if forecast exists and belongs to user
    await this.getForecastById(id, userId);

    await this.forecastRepository.delete(id, userId);
  }
}