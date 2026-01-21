import { Request, Response, NextFunction } from 'express';
import { BankAccountService } from '@/services/bankAccountService';
import { AuthRequest } from '@/middleware/auth';
import { ApiResponse } from '@/types/api';

export class BankAccountController {
  private bankAccountService: BankAccountService;

  constructor() {
    this.bankAccountService = new BankAccountService();
  }

  getBankAccounts = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const accounts = await this.bankAccountService.getBankAccountsByUserId(userId);

      const response: ApiResponse = {
        data: accounts,
        message: `${accounts.length} contas encontradas`,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  getBankAccount = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const account = await this.bankAccountService.getBankAccountById(id, userId);

      const response: ApiResponse = {
        data: account,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  createBankAccount = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const accountData = {
        ...req.body,
        userId,
      };

      const account = await this.bankAccountService.createBankAccount(accountData);

      const response: ApiResponse = {
        data: account,
        message: 'Conta bancária criada com sucesso',
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  updateBankAccount = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const account = await this.bankAccountService.updateBankAccount(id, userId, req.body);

      const response: ApiResponse = {
        data: account,
        message: 'Conta bancária atualizada com sucesso',
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  deleteBankAccount = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      await this.bankAccountService.deleteBankAccount(id, userId);

      const response: ApiResponse = {
        message: 'Conta bancária excluída com sucesso',
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  recalculateBalances = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const result = await this.bankAccountService.recalculateAllBalances(userId);

      const response: ApiResponse = {
        data: result,
        message: 'Saldos recalculados com sucesso',
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };
}