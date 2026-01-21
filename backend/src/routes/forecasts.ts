import { Router } from 'express';
import { ForecastController } from '@/controllers/forecastController';
import { authenticateToken } from '@/middleware/auth';
import { validateBody, validateParams } from '@/middleware/validation';
import { z } from 'zod';

const router = Router();
const forecastController = new ForecastController();

// Validation schemas
const createForecastSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  amount: z.number(),
  type: z.enum(['income', 'expense']),
  date: z.string().datetime(),
  dueDate: z.string().datetime().optional(),
  categoryId: z.string().uuid().optional(),
  bankAccountId: z.string().uuid().optional(),
  creditCardId: z.string().uuid().optional(),
  status: z.enum(['pending', 'completed', 'cancelled']).default('pending'),
  isRecurring: z.boolean().default(false),
  recurrenceType: z.enum(['monthly', 'weekly', 'yearly']).optional(),
  recurrenceEnd: z.string().datetime().optional(),
});

const updateForecastSchema = createForecastSchema.partial();

const forecastParamsSchema = z.object({
  id: z.string().uuid(),
});

// Routes
router.get('/', authenticateToken, forecastController.getForecasts);

router.get(
  '/:id',
  authenticateToken,
  validateParams(forecastParamsSchema),
  forecastController.getForecast
);

router.post(
  '/',
  authenticateToken,
  validateBody(createForecastSchema),
  forecastController.createForecast
);

router.put(
  '/:id',
  authenticateToken,
  validateParams(forecastParamsSchema),
  validateBody(updateForecastSchema),
  forecastController.updateForecast
);

router.delete(
  '/:id',
  authenticateToken,
  validateParams(forecastParamsSchema),
  forecastController.deleteForecast
);

export default router;