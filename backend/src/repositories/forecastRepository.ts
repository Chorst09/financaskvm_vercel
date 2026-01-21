import { prisma } from '@/config/database';
import { Forecast } from '@/types/api';

export class ForecastRepository {
  async findByUserId(userId: string): Promise<Forecast[]> {
    const forecasts = await prisma.forecastItem.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });

    return forecasts.map(this.mapToApiFormat);
  }

  async findById(id: string, userId: string): Promise<Forecast | null> {
    const forecast = await prisma.forecastItem.findFirst({
      where: { id, userId },
    });

    return forecast ? this.mapToApiFormat(forecast) : null;
  }

  async create(data: {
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
    const forecast = await prisma.forecastItem.create({
      data: {
        userId: data.userId,
        description: data.description,
        amount: data.amount,
        type: data.type,
        category: data.categoryId || 'Outros', // Map categoryId to category field
        date: new Date(data.date),
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        bankAccountId: data.bankAccountId || null,
        creditCardId: data.creditCardId || null,
        // Note: status, isRecurring, recurrenceType, recurrenceEnd are not in the schema
        // We'll need to add them or handle them differently
      },
    });

    return this.mapToApiFormat(forecast);
  }

  async update(id: string, userId: string, data: any): Promise<Forecast> {
    const updateData: any = { ...data };
    
    // Convert date strings to Date objects
    if (updateData.date) {
      updateData.date = new Date(updateData.date);
    }
    if (updateData.dueDate) {
      updateData.dueDate = new Date(updateData.dueDate);
    }
    
    // Map categoryId to category field
    if (updateData.categoryId) {
      updateData.category = updateData.categoryId;
      delete updateData.categoryId;
    }

    // Remove fields that don't exist in the schema
    delete updateData.status;
    delete updateData.isRecurring;
    delete updateData.recurrenceType;
    delete updateData.recurrenceEnd;

    const forecast = await prisma.forecastItem.update({
      where: { id },
      data: updateData,
    });

    return this.mapToApiFormat(forecast);
  }

  async delete(id: string, userId: string): Promise<void> {
    await prisma.forecastItem.delete({
      where: { id },
    });
  }

  private mapToApiFormat(forecast: any): Forecast {
    return {
      id: forecast.id,
      userId: forecast.userId,
      description: forecast.description,
      amount: forecast.amount,
      type: forecast.type,
      date: forecast.date,
      dueDate: forecast.dueDate,
      categoryId: forecast.category, // Map category back to categoryId
      bankAccountId: forecast.bankAccountId,
      creditCardId: forecast.creditCardId,
      status: 'pending', // Default since not in schema
      isRecurring: false, // Default since not in schema
      recurrenceType: null, // Default since not in schema
      recurrenceEnd: null, // Default since not in schema
      createdAt: forecast.createdAt,
      updatedAt: forecast.updatedAt,
    };
  }
}