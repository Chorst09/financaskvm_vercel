import { Router } from 'express';
import { authenticateToken } from '@/middleware/auth';
import { validateBody, validateParams } from '@/middleware/validation';
import { z } from 'zod';

const router = Router();

const createCreditCardSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  lastFourDigits: z.string().length(4).optional(),
  brand: z.string().optional(),
  limit: z.number().default(0),
  closingDay: z.number().min(1).max(31).optional(),
  dueDay: z.number().min(1).max(31).optional(),
});

const updateCreditCardSchema = createCreditCardSchema.partial();

const creditCardParamsSchema = z.object({
  id: z.string().uuid(),
});

// Routes
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const { prisma } = await import('@/config/database');
    const { user } = req as any;
    
    const creditCards = await prisma.creditCard.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });
    
    res.json({ data: creditCards });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticateToken, validateParams(creditCardParamsSchema), async (req, res, next) => {
  try {
    const { prisma } = await import('@/config/database');
    const { user } = req as any;
    const { id } = req.params;
    
    const creditCard = await prisma.creditCard.findFirst({
      where: { id, userId: user.id },
    });
    
    if (!creditCard) {
      res.status(404).json({ error: 'Cartão não encontrado' });
      return;
    }
    
    res.json({ data: creditCard });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticateToken, validateBody(createCreditCardSchema), async (req, res, next) => {
  try {
    const { prisma } = await import('@/config/database');
    const { user } = req as any;
    
    const creditCard = await prisma.creditCard.create({
      data: {
        ...req.body,
        userId: user.id,
      },
    });
    
    res.status(201).json({ data: creditCard, message: 'Cartão criado com sucesso' });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticateToken, validateParams(creditCardParamsSchema), validateBody(updateCreditCardSchema), async (req, res, next) => {
  try {
    const { prisma } = await import('@/config/database');
    const { user } = req as any;
    const { id } = req.params;
    
    const creditCard = await prisma.creditCard.findFirst({
      where: { id, userId: user.id },
    });
    
    if (!creditCard) {
      res.status(404).json({ error: 'Cartão não encontrado' });
      return;
    }
    
    const updated = await prisma.creditCard.update({
      where: { id },
      data: req.body,
    });
    
    res.json({ data: updated, message: 'Cartão atualizado com sucesso' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticateToken, validateParams(creditCardParamsSchema), async (req, res, next) => {
  try {
    const { prisma } = await import('@/config/database');
    const { user } = req as any;
    const { id } = req.params;
    
    const creditCard = await prisma.creditCard.findFirst({
      where: { id, userId: user.id },
    });
    
    if (!creditCard) {
      res.status(404).json({ error: 'Cartão não encontrado' });
      return;
    }
    
    await prisma.creditCard.delete({ where: { id } });
    
    res.json({ message: 'Cartão deletado com sucesso' });
  } catch (error) {
    next(error);
  }
});

export default router;
