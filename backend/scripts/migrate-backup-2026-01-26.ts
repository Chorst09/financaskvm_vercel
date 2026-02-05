/**
 * Script de Migração de Dados - Backup 2026-01-26
 * 
 * Este script migra os dados do backup do dia 2026-01-26 para o banco de dados atual.
 * PRIORIDADE: Primeiro os usuários, depois os demais dados.
 * 
 * Uso:
 * npx ts-node scripts/migrate-backup-2026-01-26.ts
 */

import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface BackupMetadata {
  exportDate: string;
  userId: string;
  userEmail: string;
  version: string;
  source: string;
}

interface BackupStats {
  bankAccounts: number;
  creditCards: number;
  vehicles: number;
  forecasts: number;
  transactions: number;
  vehicleExpenses: number;
  categories: number;
  investments: number;
  financialGoals: number;
  scheduledMaintenances: number;
  renovations: number;
  renovationExpenses: number;
  suppliers: number;
  materials: number;
  simulatedRoutes: number;
  travels: number;
}

interface BackupData {
  metadata: BackupMetadata;
  stats: BackupStats;
  transactions: any[];
  bankAccounts: any[];
  creditCards: any[];
  forecastItems: any[];
  categories: any[];
  vehicles: any[];
  vehicleExpenses: any[];
  financialGoals: any[];
}

async function createUserIfNotExists(userId: string, email: string, name?: string): Promise<string> {
  console.log(`\n🔍 Verificando usuário: ${email} (ID: ${userId})`);
  
  // Verificar por ID
  let user = await prisma.user.findUnique({
    where: { id: userId }
  });
  
  if (user) {
    console.log(`✅ Usuário encontrado pelo ID: ${user.email}`);
    return userId;
  }
  
  // Verificar por email
  user = await prisma.user.findUnique({
    where: { email: email }
  });
  
  if (user) {
    console.log(`✅ Usuário encontrado pelo email: ${user.email} (ID: ${user.id})`);
    return user.id;
  }
  
  // Criar novo usuário
  console.log(`📝 Criando novo usuário: ${email}`);
  try {
    const newUser = await prisma.user.create({
      data: {
        id: userId,
        email: email,
        name: name || 'Usuário Migrado',
        emailVerified: new Date(),
        role: 'user',
        status: 'active',
        licenseStatus: 'trial',
        trialEndsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });
    console.log(`✅ Usuário criado com sucesso: ${newUser.email} (ID: ${newUser.id})`);
    return newUser.id;
  } catch (error: any) {
    console.error(`❌ Erro ao criar usuário: ${error.message}`);
    throw error;
  }
}

async function migrateBackup() {
  console.log('🚀 Iniciando migração do backup 2026-01-26...\n');
  console.log('📌 PRIORIDADE: Primeiro usuários → Depois dados\n');

  const backupPath = path.join(__dirname, '../../Backup/financas-zen-backup-2026-01-26.json');
  
  if (!fs.existsSync(backupPath)) {
    console.error(`❌ Arquivo de backup não encontrado: ${backupPath}`);
    process.exit(1);
  }

  console.log(`📂 Lendo arquivo de backup: ${backupPath}`);
  
  const backupContent = fs.readFileSync(backupPath, 'utf-8');
  const backup: BackupData = JSON.parse(backupContent);

  console.log('\n📋 Metadados do Backup:');
  console.log(`   - Data: ${backup.metadata.exportDate}`);
  console.log(`   - Usuário: ${backup.metadata.userEmail}`);
  console.log(`   - User ID: ${backup.metadata.userId}`);
  console.log(`   - Versão: ${backup.metadata.version}`);

  console.log('\n📊 Estatísticas:');
  console.log(`   - Contas: ${backup.stats.bankAccounts}`);
  console.log(`   - Cartões: ${backup.stats.creditCards}`);
  console.log(`   - Veículos: ${backup.stats.vehicles}`);
  console.log(`   - Previsões: ${backup.stats.forecasts}`);
  console.log(`   - Transações: ${backup.stats.transactions}`);
  console.log(`   - Despesas Veículos: ${backup.stats.vehicleExpenses}`);
  console.log(`   - Categorias: ${backup.stats.categories}`);
  console.log(`   - Metas: ${backup.stats.financialGoals}`);

  const backupUserId = backup.metadata.userId;
  const backupUserEmail = backup.metadata.userEmail;

  // ========== PASSO 1: CRIAR USUÁRIOS ==========
  console.log('\n' + '='.repeat(50));
  console.log('📋 PASSO 1: CRIAÇÃO DE USUÁRIOS');
  console.log('='.repeat(50));

  const targetUserId = await createUserIfNotExists(backupUserId, backupUserEmail);
  console.log(`\n📌 User ID para migração: ${targetUserId}`);

  // ========== PASSO 2: MIGRAR DADOS ==========
  console.log('\n' + '='.repeat(50));
  console.log('📋 PASSO 2: MIGRAÇÃO DE DADOS');
  console.log('='.repeat(50));

  try {
    // Categorias
    console.log('\n📁 Migrando Categorias...');
    if (backup.categories && backup.categories.length > 0) {
      for (const category of backup.categories) {
        try {
          const existing = await prisma.category.findFirst({
            where: { userId: targetUserId, name: category.name }
          });
          
          if (existing) {
            await prisma.category.update({
              where: { id: existing.id },
              data: {
                type: category.type,
                color: category.color || '#3b82f6',
                icon: category.icon || 'HelpCircle',
                updatedAt: new Date()
              }
            });
          } else {
            await prisma.category.create({
              data: {
                id: category.id,
                userId: targetUserId,
                name: category.name,
                type: category.type,
                color: category.color || '#3b82f6',
                icon: category.icon || 'HelpCircle',
                createdAt: new Date(category.createdAt),
                updatedAt: new Date(category.updatedAt)
              }
            });
          }
        } catch (error: any) {
          console.log(`   ⚠️  Categoria: ${category.name} - ${error.message}`);
        }
      }
      console.log(`   Total: ${backup.categories.length} categorias`);
    }

    // Contas Bancárias
    console.log('\n🏦 Migrando Contas...');
    if (backup.bankAccounts && backup.bankAccounts.length > 0) {
      for (const account of backup.bankAccounts) {
        try {
          await prisma.bankAccount.upsert({
            where: { id: account.id },
            update: {
              name: account.name,
              accountNumber: account.accountNumber,
              agency: account.agency,
              balance: account.balance,
              accountLimit: account.accountLimit || 5000,
              accountType: account.accountType || 'checking',
              logoKey: account.logoKey,
              photoUrl: account.photoUrl,
              updatedAt: new Date()
            },
            create: {
              id: account.id,
              userId: targetUserId,
              name: account.name,
              accountNumber: account.accountNumber,
              agency: account.agency,
              balance: account.balance,
              accountLimit: account.accountLimit || 5000,
              accountType: account.accountType || 'checking',
              logoKey: account.logoKey,
              photoUrl: account.photoUrl,
              createdAt: new Date(account.createdAt),
              updatedAt: new Date(account.updatedAt)
            }
          });
        } catch (error: any) {
          console.log(`   ⚠️  Conta: ${account.name} - ${error.message}`);
        }
      }
      console.log(`   Total: ${backup.bankAccounts.length} contas`);
    }

    // Cartões de Crédito
    console.log('\n💳 Migrando Cartões...');
    if (backup.creditCards && backup.creditCards.length > 0) {
      for (const card of backup.creditCards) {
        try {
          await prisma.creditCard.upsert({
            where: { id: card.id },
            update: {
              name: card.name,
              cardNumber: card.cardNumber,
              limit: card.limit,
              currentBalance: card.currentBalance,
              dueDay: card.dueDay,
              closingDay: card.closingDay,
              logoKey: card.logoKey,
              photoUrl: card.photoUrl,
              updatedAt: new Date()
            },
            create: {
              id: card.id,
              userId: targetUserId,
              name: card.name,
              cardNumber: card.cardNumber,
              limit: card.limit,
              currentBalance: card.currentBalance,
              dueDay: card.dueDay,
              closingDay: card.closingDay,
              logoKey: card.logoKey,
              photoUrl: card.photoUrl,
              createdAt: new Date(card.createdAt),
              updatedAt: new Date(card.updatedAt)
            }
          });
        } catch (error: any) {
          console.log(`   ⚠️  Cartão: ${card.name} - ${error.message}`);
        }
      }
      console.log(`   Total: ${backup.creditCards.length} cartões`);
    }

    // Veículos
    console.log('\n🚗 Migrando Veículos...');
    if (backup.vehicles && backup.vehicles.length > 0) {
      for (const vehicle of backup.vehicles) {
        try {
          await prisma.vehicle.upsert({
            where: { id: vehicle.id },
            update: {
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              licensePlate: vehicle.licensePlate || vehicle.plate,
              plate: vehicle.plate || vehicle.licensePlate,
              color: vehicle.color,
              purchaseOdometer: vehicle.purchaseOdometer,
              photoUrl: vehicle.photoUrl,
              logoKey: vehicle.logoKey,
              updatedAt: new Date()
            },
            create: {
              id: vehicle.id,
              userId: targetUserId,
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              licensePlate: vehicle.licensePlate || vehicle.plate,
              plate: vehicle.plate || vehicle.licensePlate,
              color: vehicle.color,
              purchaseOdometer: vehicle.purchaseOdometer,
              photoUrl: vehicle.photoUrl,
              logoKey: vehicle.logoKey,
              createdAt: new Date(vehicle.createdAt),
              updatedAt: new Date(vehicle.updatedAt)
            }
          });
        } catch (error: any) {
          console.log(`   ⚠️  Veículo: ${vehicle.name} - ${error.message}`);
        }
      }
      console.log(`   Total: ${backup.vehicles.length} veículos`);
    }

    // Transações
    console.log('\n💰 Migrando Transações...');
    if (backup.transactions && backup.transactions.length > 0) {
      let migrated = 0;
      for (const transaction of backup.transactions) {
        try {
          await prisma.transaction.upsert({
            where: { id: transaction.id },
            update: {
              description: transaction.description,
              amount: transaction.amount,
              type: transaction.type,
              date: new Date(transaction.date),
              status: transaction.status || 'completed',
              categoryId: transaction.categoryId,
              bankAccountId: transaction.bankAccountId,
              creditCardId: transaction.creditCardId,
              updatedAt: new Date()
            },
            create: {
              id: transaction.id,
              userId: targetUserId,
              description: transaction.description,
              amount: transaction.amount,
              type: transaction.type,
              date: new Date(transaction.date),
              status: transaction.status || 'completed',
              categoryId: transaction.categoryId,
              bankAccountId: transaction.bankAccountId,
              creditCardId: transaction.creditCardId,
              createdAt: new Date(transaction.createdAt),
              updatedAt: new Date(transaction.updatedAt)
            }
          });
          migrated++;
        } catch (error: any) {
          const isUniqueError = error.message.includes('P2002') || error.message.includes('unique');
          if (!isUniqueError) {
            console.log(`   ⚠️  Transação: ${transaction.id} - ${error.message}`);
          }
        }
      }
      console.log(`   Total: ${migrated}/${backup.transactions.length} transações`);
    }

    // Previsões
    console.log('\n📈 Migrando Previsões...');
    if (backup.forecastItems && backup.forecastItems.length > 0) {
      let migrated = 0;
      for (const forecast of backup.forecastItems) {
        try {
          await prisma.forecastItem.upsert({
            where: { id: forecast.id },
            update: {
              description: forecast.description,
              amount: forecast.amount,
              type: forecast.type,
              category: forecast.category,
              date: new Date(forecast.date),
              dueDate: forecast.dueDate ? new Date(forecast.dueDate) : null,
              creditCardId: forecast.creditCardId,
              explicitBankName: forecast.explicitBankName,
              bankAccountId: forecast.bankAccountId,
              isFixed: forecast.isFixed || false,
              installmentId: forecast.installmentId,
              currentInstallment: forecast.currentInstallment,
              totalInstallments: forecast.totalInstallments,
              updatedAt: new Date()
            },
            create: {
              id: forecast.id,
              userId: targetUserId,
              description: forecast.description,
              amount: forecast.amount,
              type: forecast.type,
              category: forecast.category,
              date: new Date(forecast.date),
              dueDate: forecast.dueDate ? new Date(forecast.dueDate) : null,
              creditCardId: forecast.creditCardId,
              explicitBankName: forecast.explicitBankName,
              bankAccountId: forecast.bankAccountId,
              isFixed: forecast.isFixed || false,
              installmentId: forecast.installmentId,
              currentInstallment: forecast.currentInstallment,
              totalInstallments: forecast.totalInstallments,
              createdAt: new Date(forecast.createdAt),
              updatedAt: new Date(forecast.updatedAt)
            }
          });
          migrated++;
        } catch (error: any) {
          const isUniqueError = error.message.includes('P2002') || error.message.includes('unique');
          if (!isUniqueError) {
            console.log(`   ⚠️  Previsão: ${forecast.id} - ${error.message}`);
          }
        }
      }
      console.log(`   Total: ${migrated}/${backup.forecastItems.length} previsões`);
    }

    // Despesas de Veículos
    console.log('\n🔧 Migrando Despesas de Veículos...');
    if (backup.vehicleExpenses && backup.vehicleExpenses.length > 0) {
      let migrated = 0;
      for (const expense of backup.vehicleExpenses) {
        try {
          await prisma.vehicleExpense.upsert({
            where: { id: expense.id },
            update: {
              vehicleId: expense.vehicleId,
              description: expense.description,
              amount: expense.amount,
              type: expense.type,
              date: new Date(expense.date),
              odometer: expense.odometer,
              fuelType: expense.fuelType,
              quantity: expense.quantity,
              pricePerLiter: expense.pricePerLiter,
              updatedAt: new Date()
            },
            create: {
              id: expense.id,
              userId: targetUserId,
              vehicleId: expense.vehicleId,
              description: expense.description,
              amount: expense.amount,
              type: expense.type,
              date: new Date(expense.date),
              odometer: expense.odometer,
              fuelType: expense.fuelType,
              quantity: expense.quantity,
              pricePerLiter: expense.pricePerLiter,
              createdAt: new Date(expense.createdAt),
              updatedAt: new Date(expense.updatedAt)
            }
          });
          migrated++;
        } catch (error: any) {
          const isUniqueError = error.message.includes('P2002') || error.message.includes('unique');
          if (!isUniqueError) {
            console.log(`   ⚠️  Despesa: ${expense.id} - ${error.message}`);
          }
        }
      }
      console.log(`   Total: ${migrated}/${backup.vehicleExpenses.length} despesas`);
    }

    // Metas Financeiras
    console.log('\n🎯 Migrando Metas...');
    if (backup.financialGoals && backup.financialGoals.length > 0) {
      for (const goal of backup.financialGoals) {
        try {
          await prisma.financialGoal.upsert({
            where: { id: goal.id },
            update: {
              name: goal.name,
              targetAmount: goal.targetAmount,
              currentAmount: goal.currentAmount || 0,
              deadline: new Date(goal.deadline),
              category: goal.category,
              updatedAt: new Date()
            },
            create: {
              id: goal.id,
              userId: targetUserId,
              name: goal.name,
              targetAmount: goal.targetAmount,
              currentAmount: goal.currentAmount || 0,
              deadline: new Date(goal.deadline),
              category: goal.category,
              createdAt: new Date(goal.createdAt),
              updatedAt: new Date(goal.updatedAt)
            }
          });
        } catch (error: any) {
          console.log(`   ⚠️  Meta: ${goal.name} - ${error.message}`);
        }
      }
      console.log(`   Total: ${backup.financialGoals.length} metas`);
    }

    console.log('\n' + '='.repeat(50));
    console.log('✅ MIGRAÇÃO CONCLUÍDA!');
    console.log('='.repeat(50));

    console.log('\n📊 Resumo Final:');
    console.log(`   👤 Usuário: ${backupUserEmail} (ID: ${targetUserId})`);
    console.log(`   - Categorias: ${backup.categories?.length || 0}`);
    console.log(`   - Contas: ${backup.bankAccounts?.length || 0}`);
    console.log(`   - Cartões: ${backup.creditCards?.length || 0}`);
    console.log(`   - Veículos: ${backup.vehicles?.length || 0}`);
    console.log(`   - Transações: ${backup.transactions?.length || 0}`);
    console.log(`   - Previsões: ${backup.forecastItems?.length || 0}`);
    console.log(`   - Despesas Veículos: ${backup.vehicleExpenses?.length || 0}`);
    console.log(`   - Metas: ${backup.financialGoals?.length || 0}`);

  } catch (error: any) {
    console.error('\n❌ Erro durante a migração:', error.message);
    throw error;
  }
}

migrateBackup()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
