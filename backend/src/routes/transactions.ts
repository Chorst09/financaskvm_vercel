import { Router } from 'express';
import { authenticateToken } from '@/middleware/auth';
import { validateBody, validateParams, validateQuery } from '@/middleware/validation';
import { z } from 'zod';

const router = Router();

const createTransactionSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  amount: z.number(),
  type: z.enum(['income', 'expense']),
  date: z.string().datetime(),
  categoryId: z.string().uuid().optional(),
  bankAccountId: z.string().uuid().optional(),
  creditCardId: z.string().uuid().optional(),
  isRecurring: z.boolean().default(false),
  recurrenceType: z.enum(['monthly', 'weekly', 'yearly']).optional(),
  observation: z.string().optional(),
});

const updateTransactionSchema = createTransactionSchema.partial();

const transactionParamsSchema = z.object({
  id: z.string().uuid(),
});

const transactionQuerySchema = z.object({
  bankAccountId: z.string().uuid().optional(),
  creditCardId: z.string().uuid().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  type: z.enum(['income', 'expense']).optional(),
});

// Routes
router.get('/', authenticateToken, validateQuery(transactionQuerySchema), async (req, res, next) => {
  try {
    const { prisma } = await import('@/config/database');
    const { user } = req as any;
    const query = req.query as any;
    
    const where: any = { userId: user.id };
    
    if (query.bankAccountId) where.bankAccountId = query.bankAccountId;
    if (query.creditCardId) where.creditCardId = query.creditCardId;
    if (query.type) where.type = query.type;
    if (query.startDate || query.endDate) {
      where.date = {};
      if (query.startDate) where.date.gte = new Date(query.startDate);
      if (query.endDate) where.date.lte = new Date(query.endDate);
    }
    
    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        category: { select: { id: true, name: true, icon: true, color: true } },
        bankAccount: { select: { id: true, name: true } },
        creditCard: { select: { id: true, name: true } },
      },
      orderBy: { date: 'desc' },
    });
    
    res.json({ data: transactions });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticateToken, validateParams(transactionParamsSchema), async (req, res, next) => {
  try {
    const { prisma } = await import('@/config/database');
    const { user } = req as any;
    const { id } = req.params;
    
    const transaction = await prisma.transaction.findFirst({
      where: { id, userId: user.id },
      include: {
        category: true,
        bankAccount: true,
        creditCard: true,
      },
    });
    
    if (!transaction) {
      res.status(404).json({ error: 'Transação não encontrada' });
      return;
    }
    
    res.json({ data: transaction });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticateToken, validateBody(createTransactionSchema), async (req, res, next) => {
  try {
    const { prisma } = await import('@/config/database');
    const { user } = req as any;
    
    // If bank account provided, update balance
    if (req.body.bankAccountId) {
      const account = await prisma.bankAccount.findFirst({
        where: { id: req.body.bankAccountId, userId: user.id },
      });
      if (account) {
        const balanceChange = req.body.type === 'income' ? req.body.amount : -req.body.amount;
        await prisma.bankAccount.update({
          where: { id: req.body.bankAccountId },
          data: { balance: account.balance + balanceChange },
        });
      }
    }
    
    const transaction = await prisma.transaction.create({
      data: {
        ...req.body,
        userId: user.id,
      },
      include: {
        category: true,
        bankAccount: true,
        creditCard: true,
      },
    });
    
    res.status(201).json({ data: transaction, message: 'Transação criada com sucesso' });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticateToken, validateParams(transactionParamsSchema), validateBody(updateTransactionSchema), async (req, res, next) => {
  try {
    const { prisma } = await import('@/config/database');
    const { user } = req as any;
    const { id } = req.params;
    
    const transaction = await prisma.transaction.findFirst({
      where: { id, userId: user.id },
    });
    
    if (!transaction) {
      res.status(404).json({ error: 'Transação não encontrada' });
      return;
    }
    
    const updated = await prisma.transaction.update({
      where: { id },
      data: req.body,
      include: {
        category: true,
        bankAccount: true,
        creditCard: true,
      },
    });
    
    res.json({ data: updated, message: 'Transação atualizada com sucesso' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticateToken, validateParams(transactionParamsSchema), async (req, res, next) => {
  try {
    const { prisma } = await import('@/config/database');
    const { user } = req as any;
    const { id } = req.params;
    
    const transaction = await prisma.transaction.findFirst({
      where: { id, userId: user.id },
    });
    
    if (!transaction) {
      res.status(404).json({ error: 'Transação não encontrada' });
      return;
    }
    
    // Reverse balance change if bank account
    if (transaction.bankAccountId) {
      const account = await prisma.bankAccount.findFirst({
        where: { id: transaction.bankAccountId, userId: user.id },
      });
      if (account) {
        const balanceChange = transaction.type === 'income' ? -transaction.amount : transaction.amount;
        await prisma.bankAccount.update({
          where: { id: transaction.bankAccountId },
          data: { balance: account.balance + balanceChange },
        });
      }
    }
    
    await prisma.transaction.delete({ where: { id } });
    
    res.json({ message: 'Transação deletada com sucesso' });
  } catch (error) {
    next(error);
  }
});

export default router;
