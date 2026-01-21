import { CategoryRepository } from '@/repositories/categoryRepository';
import { Category } from '@/types/api';
import { ApiError } from '@/middleware/errorHandler';

export class CategoryService {
  private categoryRepository: CategoryRepository;

  constructor() {
    this.categoryRepository = new CategoryRepository();
  }

  async getCategoriesByUserId(userId: string, type?: 'income' | 'expense'): Promise<Category[]> {
    return this.categoryRepository.findByUserId(userId, type);
  }

  async getCategoryById(id: string, userId: string): Promise<Category> {
    const category = await this.categoryRepository.findById(id, userId);
    
    if (!category) {
      const error = new Error('Categoria não encontrada') as ApiError;
      error.statusCode = 404;
      throw error;
    }

    return category;
  }

  async createCategory(data: {
    userId: string;
    name: string;
    type: 'income' | 'expense';
    color?: string;
    icon?: string;
  }): Promise<Category> {
    // Validate required fields
    if (!data.name || !data.type) {
      const error = new Error('Campos obrigatórios: name, type') as ApiError;
      error.statusCode = 400;
      throw error;
    }

    // Check if category with same name already exists for this user
    const existingCategory = await this.categoryRepository.findByName(
      data.name,
      data.userId
    );

    if (existingCategory) {
      const error = new Error('Já existe uma categoria com este nome') as ApiError;
      error.statusCode = 400;
      throw error;
    }

    return this.categoryRepository.create(data);
  }

  async updateCategory(id: string, userId: string, data: Partial<Category>): Promise<Category> {
    // Check if category exists and belongs to user
    await this.getCategoryById(id, userId);

    // If updating name, check for duplicates
    if (data.name) {
      const existingCategory = await this.categoryRepository.findByName(
        data.name,
        userId
      );

      if (existingCategory && existingCategory.id !== id) {
        const error = new Error('Já existe uma categoria com este nome') as ApiError;
        error.statusCode = 400;
        throw error;
      }
    }

    // Remove fields that shouldn't be updated
    const { id: _, userId: __, createdAt, updatedAt, ...updateData } = data;

    return this.categoryRepository.update(id, userId, updateData);
  }

  async deleteCategory(id: string, userId: string): Promise<void> {
    // Check if category exists and belongs to user
    await this.getCategoryById(id, userId);

    // Check if category is being used by transactions
    const isUsed = await this.categoryRepository.isUsedByTransactions(id, userId);
    
    if (isUsed) {
      const error = new Error('Não é possível excluir categoria que possui transações associadas') as ApiError;
      error.statusCode = 400;
      throw error;
    }

    await this.categoryRepository.delete(id, userId);
  }
}