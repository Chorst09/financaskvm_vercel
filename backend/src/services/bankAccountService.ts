import { BankAccountRepository } from '@/repositories/bankAccountRepository';
import { BankAccount } from '@/types/api';
import { ApiError } from '@/middleware/errorHandler';

export class BankAccountService {
  private bankAccountRepository: BankAccountRepository;

  constructor() {
    this.bankAccountRepository = new BankAccountRepository();
  }

  async getBankAccountsByUserId(userId: string): Promise<BankAccount[]> {
    return this.bankAccountRepository.findByUserId(userId);
  }

  async getBankAccountById(id: string, userId: string): Promise<BankAccount> {
    const account = await this.bankAccountRepository.findById(id, userId);
    
    if (!account) {
      const error = new Error('Conta bancária não encontrada') as ApiError;
      error.statusCode = 404;
      throw error;
    }

    return account;
  }

  async createBankAccount(data: {
    userId: string;
    name: string;
    accountNumber: string;
    agency?: string;
    accountType?: 'corrente' | 'poupança' | 'investimento';
    balance?: number;
    accountLimit?: number;
    logoKey?: string;
    photoUrl?: string;
  }): Promise<BankAccount> {
    // Validate required fields
    if (!data.name || !data.accountNumber) {
      const error = new Error('Campos obrigatórios: name, accountNumber') as ApiError;
      error.statusCode = 400;
      throw error;
    }

    // Check if account with same number already exists for this user
    const existingAccount = await this.bankAccountRepository.findByAccountNumber(
      data.accountNumber,
      data.userId
    );

    if (existingAccount) {
      const error = new Error('Já existe uma conta com este número') as ApiError;
      error.statusCode = 400;
      throw error;
    }

    return this.bankAccountRepository.create(data);
  }

  async updateBankAccount(id: string, userId: string, data: Partial<BankAccount>): Promise<BankAccount> {
    // Check if account exists and belongs to user
    await this.getBankAccountById(id, userId);

    // Remove fields that shouldn't be updated
    const { id: _, userId: __, createdAt, updatedAt, ...updateData } = data;

    return this.bankAccountRepository.update(id, userId, updateData);
  }

  async deleteBankAccount(id: string, userId: string): Promise<void> {
    // Check if account exists and belongs to user
    await this.getBankAccountById(id, userId);

    await this.bankAccountRepository.delete(id, userId);
  }

  async recalculateAllBalances(userId: string): Promise<{ updated: number }> {
    const accounts = await this.bankAccountRepository.findByUserId(userId);
    let updated = 0;

    for (const account of accounts) {
      try {
        await this.bankAccountRepository.recalculateBalance(account.id, userId);
        updated++;
      } catch (error) {
        console.error(`Erro ao recalcular saldo da conta ${account.id}:`, error);
      }
    }

    return { updated };
  }
}