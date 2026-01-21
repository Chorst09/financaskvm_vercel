import { prisma } from '@/config/database';
import { Category } from '@/types/api';

export class CategoryRepository {
  async findByUserId(userId: string, type?: 'income' | 'expense'): Promise<Category[]> {
    const where: any = { userId };
    
    if (type) {
      where.type = type;
    }

    const categories = await prisma.category.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    return categories.map(this.mapToApiFormat);
  }

  async findById(id: string, userId: string): Promise<Category | null> {
    const category = await prisma.category.findFirst({
      where: { id, userId },
    });

    return category ? this.mapToApiFormat(category) : null;
  }

  async findByName(name: string, userId: string): Promise<Category | null> {
    const category = await prisma.category.findFirst({
      where: { name, userId },
    });

    return category ? this.mapToApiFormat(category) : null;
  }

  async create(data: {
    userId: string;
    name: string;
    type: 'income' | 'expense';
    color?: string;
    icon?: string;
  }): Promise<Category> {
    const category = await prisma.category.create({
      data: {
        userId: data.userId,
        name: data.name,
        type: data.type,
        color: data.color || '#3b82f6',
        icon: data.icon || 'HelpCircle',
      },
    });

    return this.mapToApiFormat(category);
  }

  async update(id: string, userId: string, data: any): Promise<Category> {
    const category = await prisma.category.update({
      where: { id },
      data,
    });

    return this.mapToApiFormat(category);
  }

  async delete(id: string, userId: string): Promise<void> {
    await prisma.category.delete({
      where: { id },
    });
  }

  async isUsedByTransactions(categoryId: string, userId: string): Promise<boolean> {
    const count = await prisma.transaction.count({
      where: {
        categoryId,
        userId,
      },
    });

    return count > 0;
  }

  private mapToApiFormat(category: any): Category {
    return {
      id: category.id,
      userId: category.userId,
      name: category.name,
      type: category.type,
      color: category.color,
      icon: category.icon,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }
}