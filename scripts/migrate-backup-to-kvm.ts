#!/usr/bin/env npx tsx

/**
 * Script para migrar backup para o banco de produção KVM
 * Execute: npx tsx SCRIPTS/migrate-backup-to-kvm.ts
 */

import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

interface BackupData {
  metadata: {
    exportDate: string;
    userId: string;
    userEmail: string;
    version: string;
    source: string;
  };
  stats: any;
  transactions?: any[];
  bankAccounts?: any[];
  creditCards?: any[];
  vehicles?: any[];
  vehicleExpenses?: any[];
  forecasts?: any[];
  categories?: any[];
  investments?: any[];
  financialGoals?: any[];
  scheduledMaintenances?: any[];
  renovations?: any[];
  renovationExpenses?: any[];
  suppliers?: any[];
  materials?: any[];
  simulatedRoutes?: any[];
  travels?: any[];
}

async function migrateBackupToKVM() {
  console.log('🚀 Iniciando migração do backup para KVM...\n');

  try {
    // 1. Verificar se há dados existentes
    console.log('1️⃣ Verificando dados existentes...');
    const existingTransactions = await prisma.transaction.count();
    const existingUsers = await prisma.user.count();
    
    console.log(`   Usuários existentes: ${existingUsers}`);
    console.log(`   Transações existentes: ${existingTransactions}`);

    if (existingTransactions > 0) {
      console.log('⚠️  Já existem transações no banco. Deseja continuar? (y/N)');
      // Em produção, você pode querer adicionar uma confirmação aqui
    }

    // 2. Carregar backup mais recente
    console.log('\n2️⃣ Carregando backup...');
    const backupPath = path.join(process.cwd(), 'Backup', 'financas-zen-backup-2026-01-26.json');
    
    if (!fs.existsSync(backupPath)) {
      throw new Error(`Backup não encontrado: ${backupPath}`);
    }

    const backupContent = fs.readFileSync(backupPath, 'utf-8');
    const backup: BackupData = JSON.parse(backupContent);

    console.log(`   ✅ Backup carregado: ${backup.metadata.exportDate}`);
    console.log(`   📊 Stats:`, backup.stats);

    // 3. Verificar/criar usuário do backup
    console.log('\n3️⃣ Verificando usuário do backup...');
    let targetUser = await prisma.user.findUnique({
      where: { email: backup.metadata.userEmail }
    });

    if (!targetUser) {
      console.log(`   Criando usuário: ${backup.metadata.userEmail}`);
      targetUser = await prisma.user.create({
        data: {
          id: backup.metadata.userId,
          email: backup.metadata.userEmail,
          name: backup.metadata.userEmail.split('@')[0],
          role: 'admin',
          status: 'active',
          licenseStatus: 'premium',
          licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 ano
          trialEndsAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          googleDriveConnected: false,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });
    }

    console.log(`   ✅ Usuário: ${targetUser.email} (${targetUser.id})`);

    // 4. Migrar categorias
    if (backup.categories && backup.categories.length > 0) {
      console.log('\n4️⃣ Migrando categorias...');
      for (const category of backup.categories) {
        try {
          await prisma.category.upsert({
            where: { id: category.id },
            update: {
              name: category.name,
              type: category.type,
              color: category.color,
              icon: category.icon,
              updatedAt: new Date()
            },
            create: {
              id: category.id,
              name: category.name,
              type: category.type,
              color: category.color,
              icon: category.icon,
              userId: targetUser.id,
              createdAt: new Date(category.createdAt),
              updatedAt: new Date()
            }
          });
        } catch (error) {
          console.warn(`   ⚠️  Erro ao migrar categoria ${category.name}:`, error);
        }
      }
      console.log(`   ✅ ${backup.categories.length} categorias migradas`);
    }

    // 5. Migrar contas bancárias
    if (backup.bankAccounts && backup.bankAccounts.length > 0) {
      console.log('\n5️⃣ Migrando contas bancárias...');
      for (const account of backup.bankAccounts) {
        try {
          await prisma.bankAccount.upsert({
            where: { id: account.id },
            update: {
              name: account.name,
              bank: account.bank,
              type: account.type,
              balance: account.balance,
              updatedAt: new Date()
            },
            create: {
              id: account.id,
              name: account.name,
              bank: account.bank,
              type: account.type,
              balance: account.balance,
              userId: targetUser.id,
              createdAt: new Date(account.createdAt),
              updatedAt: new Date()
            }
          });
        } catch (error) {
          console.warn(`   ⚠️  Erro ao migrar conta ${account.name}:`, error);
        }
      }
      console.log(`   ✅ ${backup.bankAccounts.length} contas bancárias migradas`);
    }

    // 6. Migrar cartões de crédito
    if (backup.creditCards && backup.creditCards.length > 0) {
      console.log('\n6️⃣ Migrando cartões de crédito...');
      for (const card of backup.creditCards) {
        try {
          await prisma.creditCard.upsert({
            where: { id: card.id },
            update: {
              name: card.name,
              bank: card.bank,
              limit: card.limit,
              closingDay: card.closingDay,
              dueDay: card.dueDay,
              updatedAt: new Date()
            },
            create: {
              id: card.id,
              name: card.name,
              bank: card.bank,
              limit: card.limit,
              closingDay: card.closingDay,
              dueDay: card.dueDay,
              userId: targetUser.id,
              createdAt: new Date(card.createdAt),
              updatedAt: new Date()
            }
          });
        } catch (error) {
          console.warn(`   ⚠️  Erro ao migrar cartão ${card.name}:`, error);
        }
      }
      console.log(`   ✅ ${backup.creditCards.length} cartões de crédito migrados`);
    }

    // 7. Migrar veículos
    if (backup.vehicles && backup.vehicles.length > 0) {
      console.log('\n7️⃣ Migrando veículos...');
      for (const vehicle of backup.vehicles) {
        try {
          await prisma.vehicle.upsert({
            where: { id: vehicle.id },
            update: {
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              plate: vehicle.plate,
              color: vehicle.color,
              fuelType: vehicle.fuelType,
              updatedAt: new Date()
            },
            create: {
              id: vehicle.id,
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              plate: vehicle.plate,
              color: vehicle.color,
              fuelType: vehicle.fuelType,
              userId: targetUser.id,
              createdAt: new Date(vehicle.createdAt),
              updatedAt: new Date()
            }
          });
        } catch (error) {
          console.warn(`   ⚠️  Erro ao migrar veículo ${vehicle.name}:`, error);
        }
      }
      console.log(`   ✅ ${backup.vehicles.length} veículos migrados`);
    }

    // 8. Migrar transações
    if (backup.transactions && backup.transactions.length > 0) {
      console.log('\n8️⃣ Migrando transações...');
      let migratedCount = 0;
      for (const transaction of backup.transactions) {
        try {
          await prisma.transaction.upsert({
            where: { id: transaction.id },
            update: {
              description: transaction.description,
              amount: transaction.amount,
              type: transaction.type,
              date: new Date(transaction.date),
              status: transaction.status,
              categoryId: transaction.categoryId,
              bankAccountId: transaction.bankAccountId,
              creditCardId: transaction.creditCardId,
              updatedAt: new Date()
            },
            create: {
              id: transaction.id,
              description: transaction.description,
              amount: transaction.amount,
              type: transaction.type,
              date: new Date(transaction.date),
              status: transaction.status,
              categoryId: transaction.categoryId,
              bankAccountId: transaction.bankAccountId,
              creditCardId: transaction.creditCardId,
              userId: targetUser.id,
              createdAt: new Date(transaction.createdAt),
              updatedAt: new Date()
            }
          });
          migratedCount++;
        } catch (error) {
          console.warn(`   ⚠️  Erro ao migrar transação ${transaction.description}:`, error);
        }
      }
      console.log(`   ✅ ${migratedCount}/${backup.transactions.length} transações migradas`);
    }

    // 9. Migrar previsões
    if (backup.forecasts && backup.forecasts.length > 0) {
      console.log('\n9️⃣ Migrando previsões...');
      let migratedCount = 0;
      for (const forecast of backup.forecasts) {
        try {
          await prisma.forecastItem.upsert({
            where: { id: forecast.id },
            update: {
              description: forecast.description,
              amount: forecast.amount,
              type: forecast.type,
              dueDate: new Date(forecast.dueDate),
              status: forecast.status,
              categoryId: forecast.categoryId,
              bankAccountId: forecast.bankAccountId,
              creditCardId: forecast.creditCardId,
              isRecurring: forecast.isRecurring,
              recurrenceType: forecast.recurrenceType,
              recurrenceInterval: forecast.recurrenceInterval,
              installments: forecast.installments,
              currentInstallment: forecast.currentInstallment,
              updatedAt: new Date()
            },
            create: {
              id: forecast.id,
              description: forecast.description,
              amount: forecast.amount,
              type: forecast.type,
              dueDate: new Date(forecast.dueDate),
              status: forecast.status,
              categoryId: forecast.categoryId,
              bankAccountId: forecast.bankAccountId,
              creditCardId: forecast.creditCardId,
              isRecurring: forecast.isRecurring || false,
              recurrenceType: forecast.recurrenceType,
              recurrenceInterval: forecast.recurrenceInterval,
              installments: forecast.installments,
              currentInstallment: forecast.currentInstallment,
              userId: targetUser.id,
              createdAt: new Date(forecast.createdAt),
              updatedAt: new Date()
            }
          });
          migratedCount++;
        } catch (error) {
          console.warn(`   ⚠️  Erro ao migrar previsão ${forecast.description}:`, error);
        }
      }
      console.log(`   ✅ ${migratedCount}/${backup.forecasts.length} previsões migradas`);
    }

    // 10. Verificar migração
    console.log('\n🔍 Verificando migração...');
    const finalStats = {
      users: await prisma.user.count(),
      transactions: await prisma.transaction.count(),
      creditCards: await prisma.creditCard.count(),
      bankAccounts: await prisma.bankAccount.count(),
      vehicles: await prisma.vehicle.count(),
      forecasts: await prisma.forecastItem.count(),
      categories: await prisma.category.count()
    };

    console.log('   📊 Dados finais no banco:');
    Object.entries(finalStats).forEach(([key, value]) => {
      console.log(`     ${key}: ${value}`);
    });

    console.log('\n✅ Migração concluída com sucesso!');
    console.log('\n🔗 Teste a aplicação em:');
    console.log('   http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io');

  } catch (error) {
    console.error('❌ Erro durante a migração:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar migração
migrateBackupToKVM().catch(console.error);