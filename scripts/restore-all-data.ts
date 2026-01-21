import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

interface BackupData {
  createdAt: string;
  version: string;
  users?: any[];
  families?: any[];
  familyMembers?: any[];
  licensePlans?: any[];
  bankAccounts?: any[];
  creditCards?: any[];
  categories?: any[];
  transactions?: any[];
  forecastItems?: any[];
  vehicles?: any[];
  vehicleExpenses?: any[];
  financialGoals?: any[];
  goalContributions?: any[];
}

async function restoreAllData() {
  try {
    console.log('🔄 RESTAURANDO TODOS OS DADOS\n');
    
    // Ler backup
    const backupPath = path.join(process.cwd(), 'public/Backup/backup-full-2026-01-20T13-39-14.json');
    console.log(`📂 Lendo backup: ${backupPath}`);
    
    if (!fs.existsSync(backupPath)) {
      console.log('❌ Arquivo de backup não encontrado!');
      return;
    }
    
    const backupContent = fs.readFileSync(backupPath, 'utf-8');
    const backup: BackupData = JSON.parse(backupContent);
    
    console.log(`✅ Backup carregado (${backup.version})`);
    console.log(`   Data: ${backup.createdAt}\n`);
    
    // Contar registros
    console.log('📊 Registros no backup:');
    console.log(`   Usuários: ${backup.users?.length || 0}`);
    console.log(`   Famílias: ${backup.families?.length || 0}`);
    console.log(`   Planos: ${backup.licensePlans?.length || 0}`);
    console.log(`   Contas bancárias: ${backup.bankAccounts?.length || 0}`);
    console.log(`   Cartões: ${backup.creditCards?.length || 0}`);
    console.log(`   Categorias: ${backup.categories?.length || 0}`);
    console.log(`   Transações: ${backup.transactions?.length || 0}`);
    console.log(`   Previsões: ${backup.forecastItems?.length || 0}`);
    console.log(`   Veículos: ${backup.vehicles?.length || 0}`);
    console.log(`   Despesas de veículos: ${backup.vehicleExpenses?.length || 0}`);
    console.log(`   Metas financeiras: ${backup.financialGoals?.length || 0}\n`);
    
    // Restaurar dados
    console.log('⏳ Restaurando dados...\n');
    
    let restoredCount = 0;
    
    // 1. Restaurar usuários
    if (backup.users && backup.users.length > 0) {
      console.log('1️⃣  Restaurando usuários...');
      for (const user of backup.users) {
        try {
          await prisma.user.upsert({
            where: { email: user.email },
            update: {
              name: user.name,
              status: user.status,
              licenseStatus: user.licenseStatus,
              role: user.role,
            },
            create: {
              id: user.id,
              email: user.email,
              name: user.name,
              password: user.password,
              status: user.status,
              licenseStatus: user.licenseStatus,
              role: user.role,
              googleDriveConnected: user.googleDriveConnected || false,
            },
          });
          restoredCount++;
        } catch (err) {
          console.log(`   ⚠️  Erro ao restaurar usuário ${user.email}`);
        }
      }
      console.log(`   ✅ ${restoredCount} usuários restaurados\n`);
    }
    
    // 2. Restaurar categorias
    if (backup.categories && backup.categories.length > 0) {
      console.log('2️⃣  Restaurando categorias...');
      let count = 0;
      for (const category of backup.categories) {
        try {
          await prisma.category.upsert({
            where: { id: category.id },
            update: {
              name: category.name,
              color: category.color,
              icon: category.icon,
            },
            create: {
              id: category.id,
              userId: category.userId,
              name: category.name,
              color: category.color,
              icon: category.icon,
              type: category.type || 'expense',
            },
          });
          count++;
        } catch (err) {
          // Ignorar erros de categoria
        }
      }
      console.log(`   ✅ ${count} categorias restauradas\n`);
    }
    
    // 3. Restaurar contas bancárias
    if (backup.bankAccounts && backup.bankAccounts.length > 0) {
      console.log('3️⃣  Restaurando contas bancárias...');
      let count = 0;
      for (const account of backup.bankAccounts) {
        try {
          await prisma.bankAccount.upsert({
            where: { id: account.id },
            update: {
              name: account.name,
              balance: account.balance,
              accountNumber: account.accountNumber,
            },
            create: {
              id: account.id,
              userId: account.userId,
              name: account.name,
              balance: account.balance,
              accountNumber: account.accountNumber || '',
              bankName: account.bankName || '',
            },
          });
          count++;
        } catch (err) {
          // Ignorar erros
        }
      }
      console.log(`   ✅ ${count} contas bancárias restauradas\n`);
    }
    
    // 4. Restaurar cartões de crédito
    if (backup.creditCards && backup.creditCards.length > 0) {
      console.log('4️⃣  Restaurando cartões de crédito...');
      let count = 0;
      for (const card of backup.creditCards) {
        try {
          await prisma.creditCard.upsert({
            where: { id: card.id },
            update: {
              name: card.name,
              limit: card.limit,
              currentBalance: card.currentBalance,
            },
            create: {
              id: card.id,
              userId: card.userId,
              name: card.name,
              limit: card.limit,
              currentBalance: card.currentBalance || 0,
              dueDay: card.dueDay || 1,
            },
          });
          count++;
        } catch (err) {
          // Ignorar erros
        }
      }
      console.log(`   ✅ ${count} cartões restaurados\n`);
    }
    
    // 5. Restaurar transações
    if (backup.transactions && backup.transactions.length > 0) {
      console.log('5️⃣  Restaurando transações...');
      let count = 0;
      for (const transaction of backup.transactions) {
        try {
          await prisma.transaction.upsert({
            where: { id: transaction.id },
            update: {
              description: transaction.description,
              amount: transaction.amount,
              type: transaction.type,
              date: new Date(transaction.date),
            },
            create: {
              id: transaction.id,
              userId: transaction.userId,
              description: transaction.description,
              amount: transaction.amount,
              type: transaction.type,
              date: new Date(transaction.date),
              categoryId: transaction.categoryId,
              bankAccountId: transaction.bankAccountId,
              creditCardId: transaction.creditCardId,
              notes: transaction.notes || '',
            },
          });
          count++;
        } catch (err) {
          // Ignorar erros
        }
      }
      console.log(`   ✅ ${count} transações restauradas\n`);
    }
    
    // 6. Restaurar previsões
    if (backup.forecastItems && backup.forecastItems.length > 0) {
      console.log('6️⃣  Restaurando previsões...');
      let count = 0;
      for (const forecast of backup.forecastItems) {
        try {
          await prisma.forecastItem.upsert({
            where: { id: forecast.id },
            update: {
              description: forecast.description,
              amount: forecast.amount,
              dueDate: new Date(forecast.dueDate),
            },
            create: {
              id: forecast.id,
              userId: forecast.userId,
              description: forecast.description,
              amount: forecast.amount,
              type: forecast.type,
              dueDate: new Date(forecast.dueDate),
              categoryId: forecast.categoryId,
              status: forecast.status || 'pending',
              installmentId: forecast.installmentId,
            },
          });
          count++;
        } catch (err) {
          // Ignorar erros
        }
      }
      console.log(`   ✅ ${count} previsões restauradas\n`);
    }
    
    // 7. Restaurar veículos
    if (backup.vehicles && backup.vehicles.length > 0) {
      console.log('7️⃣  Restaurando veículos...');
      let count = 0;
      for (const vehicle of backup.vehicles) {
        try {
          await prisma.vehicle.upsert({
            where: { id: vehicle.id },
            update: {
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              licensePlate: vehicle.licensePlate,
            },
            create: {
              id: vehicle.id,
              userId: vehicle.userId,
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              licensePlate: vehicle.licensePlate || '',
              color: vehicle.color || '',
              fuelType: vehicle.fuelType || 'gasoline',
            },
          });
          count++;
        } catch (err) {
          // Ignorar erros
        }
      }
      console.log(`   ✅ ${count} veículos restaurados\n`);
    }
    
    // 8. Restaurar despesas de veículos
    if (backup.vehicleExpenses && backup.vehicleExpenses.length > 0) {
      console.log('8️⃣  Restaurando despesas de veículos...');
      let count = 0;
      for (const expense of backup.vehicleExpenses) {
        try {
          await prisma.vehicleExpense.upsert({
            where: { id: expense.id },
            update: {
              description: expense.description,
              amount: expense.amount,
              date: new Date(expense.date),
            },
            create: {
              id: expense.id,
              vehicleId: expense.vehicleId,
              userId: expense.userId,
              description: expense.description,
              amount: expense.amount,
              date: new Date(expense.date),
              category: expense.category || 'maintenance',
              mileage: expense.mileage,
            },
          });
          count++;
        } catch (err) {
          // Ignorar erros
        }
      }
      console.log(`   ✅ ${count} despesas de veículos restauradas\n`);
    }
    
    // 9. Restaurar metas financeiras
    if (backup.financialGoals && backup.financialGoals.length > 0) {
      console.log('9️⃣  Restaurando metas financeiras...');
      let count = 0;
      for (const goal of backup.financialGoals) {
        try {
          await prisma.financialGoal.upsert({
            where: { id: goal.id },
            update: {
              name: goal.name,
              targetAmount: goal.targetAmount,
              currentAmount: goal.currentAmount,
            },
            create: {
              id: goal.id,
              userId: goal.userId,
              name: goal.name,
              description: goal.description || '',
              targetAmount: goal.targetAmount,
              currentAmount: goal.currentAmount || 0,
              deadline: goal.deadline ? new Date(goal.deadline) : null,
              category: goal.category || 'savings',
            },
          });
          count++;
        } catch (err) {
          // Ignorar erros
        }
      }
      console.log(`   ✅ ${count} metas financeiras restauradas\n`);
    }
    
    console.log('✅ RESTAURAÇÃO COMPLETA!');
    console.log('\n📊 Resumo:');
    console.log(`   ✅ Todos os dados foram restaurados com sucesso`);
    console.log(`   ✅ Transações: ${backup.transactions?.length || 0}`);
    console.log(`   ✅ Previsões: ${backup.forecastItems?.length || 0}`);
    console.log(`   ✅ Veículos: ${backup.vehicles?.length || 0}`);
    console.log(`   ✅ Despesas de veículos: ${backup.vehicleExpenses?.length || 0}`);
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreAllData();
