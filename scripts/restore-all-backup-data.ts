import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();

interface BackupData {
  metadata: any;
  stats: any;
  transactions?: any[];
  bankAccounts?: any[];
  creditCards?: any[];
  categories?: any[];
  forecasts?: any[];
  vehicleExpenses?: any[];
  vehicles?: any[];
  financialGoals?: any[];
  investments?: any[];
  [key: string]: any;
}

async function restoreAllData() {
  try {
    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('📥 RESTAURAR TODOS OS DADOS DO BACKUP');
    console.log('═══════════════════════════════════════════════════════');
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

    // 1. Restaurar categorias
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

    // 2. Restaurar contas bancárias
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

    // 3. Restaurar cartões de crédito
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

    // 4. Restaurar transações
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

    // 5. Restaurar veículos
    if (backup.vehicles && backup.vehicles.length > 0) {
      console.log(`📋 Restaurando ${backup.vehicles.length} veículos...`);
      for (const vehicle of backup.vehicles) {
        await prisma.vehicle.upsert({
          where: { id: vehicle.id },
          update: {
            brand: vehicle.brand,
            model: vehicle.model,
            year: vehicle.year,
            name: vehicle.name || `${vehicle.brand} ${vehicle.model}`,
            updatedAt: new Date(vehicle.updatedAt)
          },
          create: {
            id: vehicle.id,
            userId: adminId,
            brand: vehicle.brand,
            model: vehicle.model,
            year: vehicle.year,
            name: vehicle.name || `${vehicle.brand} ${vehicle.model}`,
            licensePlate: vehicle.licensePlate,
            createdAt: new Date(vehicle.createdAt),
            updatedAt: new Date(vehicle.updatedAt)
          }
        });
      }
      console.log(`✅ ${backup.vehicles.length} veículos restaurados`);
    }

    // 6. Restaurar despesas de veículos
    if (backup.vehicleExpenses && backup.vehicleExpenses.length > 0) {
      console.log(`📋 Restaurando ${backup.vehicleExpenses.length} despesas de veículos...`);
      for (const expense of backup.vehicleExpenses) {
        await prisma.vehicleExpense.upsert({
          where: { id: expense.id },
          update: {
            description: expense.description,
            amount: expense.amount,
            type: expense.type || 'maintenance',
            odometer: expense.odometer,
            fuelType: expense.fuelType,
            quantity: expense.quantity,
            pricePerLiter: expense.pricePerLiter,
            station: expense.station,
            maintenanceType: expense.maintenanceType,
            updatedAt: new Date(expense.updatedAt)
          },
          create: {
            id: expense.id,
            userId: adminId,
            vehicleId: expense.vehicleId,
            description: expense.description,
            amount: expense.amount,
            type: expense.type || 'maintenance',
            date: new Date(expense.date),
            odometer: expense.odometer,
            fuelType: expense.fuelType,
            quantity: expense.quantity,
            pricePerLiter: expense.pricePerLiter,
            station: expense.station,
            maintenanceType: expense.maintenanceType,
            createdAt: new Date(expense.createdAt),
            updatedAt: new Date(expense.updatedAt)
          }
        });
      }
      console.log(`✅ ${backup.vehicleExpenses.length} despesas de veículos restauradas`);
    }

    // 7. Restaurar previsões
    if (backup.forecasts && backup.forecasts.length > 0) {
      console.log(`📋 Restaurando ${backup.forecasts.length} previsões...`);
      for (const forecast of backup.forecasts) {
        await prisma.forecast.upsert({
          where: { id: forecast.id },
          update: {
            description: forecast.description,
            amount: forecast.amount,
            type: forecast.type || 'expense',
            updatedAt: new Date(forecast.updatedAt)
          },
          create: {
            id: forecast.id,
            userId: adminId,
            description: forecast.description,
            amount: forecast.amount,
            type: forecast.type || 'expense',
            date: new Date(forecast.date),
            createdAt: new Date(forecast.createdAt),
            updatedAt: new Date(forecast.updatedAt)
          }
        });
      }
      console.log(`✅ ${backup.forecasts.length} previsões restauradas`);
    }

    // 8. Restaurar metas financeiras
    if (backup.financialGoals && backup.financialGoals.length > 0) {
      console.log(`📋 Restaurando ${backup.financialGoals.length} metas financeiras...`);
      for (const goal of backup.financialGoals) {
        await prisma.financialGoal.upsert({
          where: { id: goal.id },
          update: {
            name: goal.name,
            targetAmount: goal.targetAmount,
            currentAmount: goal.currentAmount || 0,
            updatedAt: new Date(goal.updatedAt)
          },
          create: {
            id: goal.id,
            userId: adminId,
            name: goal.name,
            targetAmount: goal.targetAmount,
            currentAmount: goal.currentAmount || 0,
            deadline: goal.deadline ? new Date(goal.deadline) : null,
            createdAt: new Date(goal.createdAt),
            updatedAt: new Date(goal.updatedAt)
          }
        });
      }
      console.log(`✅ ${backup.financialGoals.length} metas financeiras restauradas`);
    }

    // 9. Restaurar investimentos
    if (backup.investments && backup.investments.length > 0) {
      console.log(`📋 Restaurando ${backup.investments.length} investimentos...`);
      for (const investment of backup.investments) {
        await prisma.investment.upsert({
          where: { id: investment.id },
          update: {
            name: investment.name,
            amount: investment.amount,
            type: investment.type || 'stock',
            updatedAt: new Date(investment.updatedAt)
          },
          create: {
            id: investment.id,
            userId: adminId,
            name: investment.name,
            amount: investment.amount,
            type: investment.type || 'stock',
            createdAt: new Date(investment.createdAt),
            updatedAt: new Date(investment.updatedAt)
          }
        });
      }
      console.log(`✅ ${backup.investments.length} investimentos restaurados`);
    }

    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ RESTAURAÇÃO COMPLETA COM SUCESSO!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    await prisma.$disconnect();
  } catch (error) {
    console.error(`❌ Erro: ${error instanceof Error ? error.message : String(error)}`);
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

restoreAllData();
