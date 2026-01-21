import { Router } from 'express';
import { BankAccountController } from '@/controllers/bankAccountController';
import { authenticateToken } from '@/middleware/auth';
import { validateBody, validateParams } from '@/middleware/validation';
import { z } from 'zod';

const router = Router();
const bankAccountController = new BankAccountController();

// Validation schemas
const createBankAccountSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  accountNumber: z.string().min(1, 'Número da conta é obrigatório'),
  agency: z.string().optional().nullable(),
  accountType: z.enum(['corrente', 'poupança', 'investimento']).default('corrente'),
  balance: z.number().default(0),
  accountLimit: z.number().optional().nullable(),
  logoKey: z.string().optional().nullable(),
  photoUrl: z.string().optional().nullable(),
});

const updateBankAccountSchema = createBankAccountSchema.partial();

const bankAccountParamsSchema = z.object({
  id: z.string().uuid(),
});

// Routes
router.get('/', authenticateToken, bankAccountController.getBankAccounts);

router.get(
  '/:id',
  authenticateToken,
  validateParams(bankAccountParamsSchema),
  bankAccountController.getBankAccount
);

router.post(
  '/',
  authenticateToken,
  validateBody(createBankAccountSchema),
  bankAccountController.createBankAccount
);

router.put(
  '/:id',
  authenticateToken,
  validateParams(bankAccountParamsSchema),
  validateBody(updateBankAccountSchema),
  bankAccountController.updateBankAccount
);

router.delete(
  '/:id',
  authenticateToken,
  validateParams(bankAccountParamsSchema),
  bankAccountController.deleteBankAccount
);

// Balance recalculation endpoint
router.post(
  '/recalculate-balances',
  authenticateToken,
  bankAccountController.recalculateBalances
);

export default router;