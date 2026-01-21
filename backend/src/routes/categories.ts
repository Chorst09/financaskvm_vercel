import { Router } from 'express';
import { CategoryController } from '@/controllers/categoryController';
import { authenticateToken } from '@/middleware/auth';
import { validateBody, validateParams, validateQuery } from '@/middleware/validation';
import { z } from 'zod';

const router = Router();
const categoryController = new CategoryController();

// Validation schemas
const createCategorySchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  type: z.enum(['income', 'expense']),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor inválida').default('#3b82f6'),
  icon: z.string().min(1, 'Ícone é obrigatório').default('HelpCircle'),
});

const updateCategorySchema = createCategorySchema.partial();

const categoryParamsSchema = z.object({
  id: z.string().uuid(),
});

const categoryQuerySchema = z.object({
  type: z.enum(['income', 'expense']).optional(),
});

// Routes
router.get(
  '/',
  authenticateToken,
  validateQuery(categoryQuerySchema),
  categoryController.getCategories
);

router.get(
  '/:id',
  authenticateToken,
  validateParams(categoryParamsSchema),
  categoryController.getCategory
);

router.post(
  '/',
  authenticateToken,
  validateBody(createCategorySchema),
  categoryController.createCategory
);

router.put(
  '/:id',
  authenticateToken,
  validateParams(categoryParamsSchema),
  validateBody(updateCategorySchema),
  categoryController.updateCategory
);

router.delete(
  '/:id',
  authenticateToken,
  validateParams(categoryParamsSchema),
  categoryController.deleteCategory
);

export default router;