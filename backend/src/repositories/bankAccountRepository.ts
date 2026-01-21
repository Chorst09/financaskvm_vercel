import { prisma } from '@/config/database';
import { BankAccount } from '@/types/api';

export class BankAccountRepository {
  async findByUserId(userId: string): Promise<BankAccount[]> {
    const accounts = await prisma.bankAccount.findMany({
      where: { userId },
      include: {
        transactions: {
          select: { id: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return accounts.map(this.mapToApiFormat);
  }

  async findById(id: string, userId: string): Promise<BankAccount | null> {
    const account = await prisma.bankAccount.findFirst({
      where: { id, userId },
      include: {
        transactions: {
          select: { id: true },
        },
      },
    });

    return account ? this.mapToApiFormat(account) : null;
  }

  async findByAccountNumber(accountNumber: string, userId: string): Promise<BankAccount | null> {
    const account = await prisma.bankAccount.findFirst({
      where: { accountNumber, userId },
    });

    return account ? this.mapToApiFormat(account) : null;
  }

  async create(data: {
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
    const account = await prisma.bankAccount.create({
      data: {
        userId: data.userId,
        name: data.name,
        accountNumber: data.accountNumber,
        agency: data.agency || null,
        accountType: data.accountType || 'corrente',
        balance: data.balance || 0,
        accountLimit: data.accountLimit || null,
        logoKey: data.logoKey || null,
        photoUrl: data.photoUrl || null,
      },
    });

    return this.mapToApiFormat(account);
  }

  async update(id: string, userId: string, data: any): Promise<BankAccount> {
    const account = await prisma.bankAccount.update({
      where: { id },
      data,
    });

    return this.mapToApiFormat(account);
  }

  async delete(id: string, userId: string): Promise<void> {
    await prisma.bankAccount.delete({
      where: { id },
    });
  }

  async recalculateBalance(accountId: string, userId: string): Promise<void> {
    // Calculate balance from transactions
    const result = await prisma.transaction.aggregate({
      where: {
        bankAccountId: accountId,
        userId,
        status: 'completed',
      },
      _sum: {
        amount: true,
      },
    });

    const totalIncome = await prisma.transaction.aggregate({
      where: {
        bankAccountId: accountId,
        userId,
        status: 'completed',
        type: 'income',
      },
      _sum: {
        amount: true,
      },
    });

    const totalExpense = await prisma.transaction.aggregate({
      where: {
        bankAccountId: accountId,
        userId,
        status: 'completed',
        type: 'expense',
      },
      _sum: {
        amount: true,
      },
    });

    const balance = (totalIncome._sum.amount || 0) - (totalExpense._sum.amount || 0);

    await prisma.bankAccount.update({
      where: { id: accountId },
      data: { balance },
    });
  }

  private mapToApiFormat(account: any): BankAccount {
    return {
      id: account.id,
      userId: account.userId,
      name: account.name,
      bankName: account.name, // Map name to bankName for frontend compatibility
      accountNumber: account.accountNumber,
      agency: account.agency,
      accountType: account.accountType,
      balance: account.balance,
      accountLimit: account.accountLimit,
      logoKey: account.logoKey,
      photoUrl: account.photoUrl,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
      transactions: account.transactions || [],
    };
  }
}