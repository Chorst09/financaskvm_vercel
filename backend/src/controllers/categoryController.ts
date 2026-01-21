import { Request, Response, NextFunction } from 'express';
import { CategoryService } from '@/services/categoryService';
import { AuthRequest } from '@/middleware/auth';
import { ApiResponse } from '@/types/api';

export class CategoryController {
  private categoryService: CategoryService;

  constructor() {
    this.categoryService = new CategoryService();
  }

  getCategories = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const { type } = req.query as { type?: 'income' | 'expense' };
      
      const categories = await this.categoryService.getCategoriesByUserId(userId, type);

      const response: ApiResponse = {
        data: categories,
        message: `${categories.length} categorias encontradas`,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  getCategory = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const category = await this.categoryService.getCategoryById(id, userId);

      const response: ApiResponse = {
        data: category,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  createCategory = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const categoryData = {
        ...req.body,
        userId,
      };

      const category = await this.categoryService.createCategory(categoryData);

      const response: ApiResponse = {
        data: category,
        message: 'Categoria criada com sucesso',
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  updateCategory = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const category = await this.categoryService.updateCategory(id, userId, req.body);

      const response: ApiResponse = {
        data: category,
        message: 'Categoria atualizada com sucesso',
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  deleteCategory = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      await this.categoryService.deleteCategory(id, userId);

      const response: ApiResponse = {
        message: 'Categoria excluída com sucesso',
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };
}