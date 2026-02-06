import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

interface BackupData {
  metadata: {
    exportDate: string;
    userId: string;
    userEmail: string;
    version: string;
    source: string;
  };
  stats: {
    bankAccounts: number;
    creditCards: number;
    vehicles: number;
    forecasts: number;
    transactions: number;
    vehicleExpenses: number;
    categories: number;
    [key: string]: number;
  };
  transactions: any[];
  bankAccounts: any[];
  creditCards: any[];
  categories: any[];
  [key: string]: any;
}

async function restore() {
  try {
    console.log('✅ Conectado ao banco de dados');
    console.log('');

    // Ler backup
    const backupPath = '/tmp/backup.json';
    if (!fs.existsSync(backupPath)) {
      console.log('❌ Arquivo de backup não encontrado em /tmp/backup.json');
      process.exit(1);
    }

    const backup: BackupData = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));

    console.log('📊 Dados do backup:');
    console.log(`   Usuário: ${backup.metadata.userEmail}`);
    console.log(`   Data: ${backup.metadata.exportDate}`);
    console.log(`   Transações: ${backup.stats.transactions}`);
    console.log(`   Contas: ${backup.stats.bankAccounts}`);
    console.log(`   Cartões: ${backup.stats.creditCards}`);
    console.log('');

    // Obter usuário admin
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });

    if (!user) {
      console.log('❌ Usuário admin não encontrado');
      process.exit(1);
    }

    const adminId = user.id;
    console.log(`✅ Usuário encontrado: ${adminId}`);
    console.log('');

    // Restaurar categorias PRIMEIRO (sem dependências)
    if (backup.categories && backup.categories.length > 0) {
      console.log(`📋 Restaurando ${backup.categories.length} categorias...`);

      for (const category of backup.categories) {
        await prisma.category.upsert({
          where: { id: category.id },
          update: {
            name: category.name,
            type: category.type,
            color: category.color,
            icon: category.icon,
            updatedAt: new Date(category.updatedAt)
          },
          create: {
            id: category.id,
            userId: adminId,
            name: category.name,
            type: category.type,
            color: category.color,
            icon: category.icon,
            createdAt: new Date(category.createdAt),
            updatedAt: new Date(category.updatedAt)
          }
        });
      }

      console.log(`✅ ${backup.categories.length} categorias restauradas`);
    }

    // Restaurar contas bancárias (antes de transações)
    if (backup.bankAccounts && backup.bankAccounts.length > 0) {
      console.log(`📋 Restaurando ${backup.bankAccounts.length} contas bancárias...`);

      for (const account of backup.bankAccounts) {
        await prisma.bankAccount.upsert({
          where: { id: account.id },
          update: {
            name: account.name,
            balance: account.balance,
            updatedAt: new Date(account.updatedAt)
          },
          create: {
            id: account.id,
            userId: adminId,
            name: account.name,
            accountNumber: account.accountNumber,
            agency: account.agency,
            balance: account.balance,
            accountLimit: account.accountLimit,
            accountType: account.accountType,
            createdAt: new Date(account.createdAt),
            updatedAt: new Date(account.updatedAt)
          }
        });
      }

      console.log(`✅ ${backup.bankAccounts.length} contas restauradas`);
    }

    // Restaurar cartões de crédito (antes de transações)
    if (backup.creditCards && backup.creditCards.length > 0) {
      console.log(`📋 Restaurando ${backup.creditCards.length} cartões de crédito...`);

      for (const card of backup.creditCards) {
        await prisma.creditCard.upsert({
          where: { id: card.id },
          update: {
            name: card.name,
            limit: card.limit,
            updatedAt: new Date(card.updatedAt)
          },
          create: {
            id: card.id,
            userId: adminId,
            name: card.name,
            cardNumber: card.cardNumber,
            limit: card.limit,
            currentBalance: card.currentBalance,
            dueDay: card.dueDay,
            closingDay: card.closingDay,
            createdAt: new Date(card.createdAt),
            updatedAt: new Date(card.updatedAt)
          }
        });
      }

      console.log(`✅ ${backup.creditCards.length} cartões restaurados`);
    }

    // Restaurar transações (depois de contas e cartões)
    if (backup.transactions && backup.transactions.length > 0) {
      console.log(`📋 Restaurando ${backup.transactions.length} transações...`);

      for (const trans of backup.transactions) {
        await prisma.transaction.upsert({
          where: { id: trans.id },
          update: {
            description: trans.description,
            amount: trans.amount,
            type: trans.type,
            date: new Date(trans.date),
            status: trans.status,
            updatedAt: new Date(trans.updatedAt)
          },
          create: {
            id: trans.id,
            userId: adminId,
            description: trans.description,
            amount: trans.amount,
            type: trans.type,
            date: new Date(trans.date),
            status: trans.status,
            categoryId: trans.categoryId,
            bankAccountId: trans.bankAccountId,
            creditCardId: trans.creditCardId,
            createdAt: new Date(trans.createdAt),
            updatedAt: new Date(trans.updatedAt),
            familyId: trans.familyId
          }
        });
      }

      console.log(`✅ ${backup.transactions.length} transações restauradas`);
    }

    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ RESTAURAÇÃO COMPLETA COM SUCESSO!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    await prisma.$disconnect();
  } catch (error) {
    console.error(`❌ Erro: ${error instanceof Error ? error.message : String(error)}`);
    await prisma.$disconnect();
    process.exit(1);
  }
}

restore();
