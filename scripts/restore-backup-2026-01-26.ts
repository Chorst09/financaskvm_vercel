import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function restoreBackup() {
  try {
    const backupPath = path.join(process.cwd(), 'Backup', 'financas-zen-backup-2026-01-26.json');
    
    console.log('📂 Carregando backup de 2026-01-26...');
    
    if (!fs.existsSync(backupPath)) {
      console.error('❌ Arquivo de backup não encontrado:', backupPath);
      return;
    }
    
    const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
    
    console.log('📊 Estatísticas do backup:');
    console.log(`   Contas bancárias: ${backupData.stats.bankAccounts}`);
    console.log(`   Cartões de crédito: ${backupData.stats.creditCards}`);
    console.log(`   Veículos: ${backupData.stats.vehicles}`);
    console.log(`   Transações: ${backupData.stats.transactions}`);
    console.log(`   Previsões: ${backupData.stats.forecasts}`);
    console.log(`   Despesas de veículos: ${backupData.stats.vehicleExpenses}`);
    console.log('');
    
    // Verificar usuário
    const userId = 'cml7bh5dm00009zkappdl1amc'; // ID do usuário chorstconsult@gmail.com criado
    
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });
    
    if (!user) {
      console.error('❌ Usuário não encontrado:', userId);
      return;
    }
    
    console.log('✅ Usuário encontrado:', user.email);
    console.log('');
    
    // Limpar dados existentes do usuário
    console.log('🧹 Limpando dados existentes...');
    
    await prisma.vehicleExpense.deleteMany({ where: { userId } });
    await prisma.forecastItem.deleteMany({ where: { userId } });
    await prisma.transaction.deleteMany({ where: { userId } });
    await prisma.vehicle.deleteMany({ where: { userId } });
    await prisma.creditCard.deleteMany({ where: { userId } });
    await prisma.bankAccount.deleteMany({ where: { userId } });
    await prisma.category.deleteMany({ where: { userId } });
    
    console.log('✅ Dados limpos');
    console.log('');
    
    // Restaurar categorias primeiro
    console.log('📁 Restaurando categorias...');
    if (backupData.categories && backupData.categories.length > 0) {
      for (const category of backupData.categories) {
        await prisma.category.create({
          data: {
            id: category.id,
            userId: userId,
            name: category.name,
            type: category.type,
            color: category.color,
            icon: category.icon,
            createdAt: new Date(category.createdAt),
            updatedAt: new Date(category.updatedAt),
            familyId: category.familyId
          }
        });
      }
      console.log(`✅ ${backupData.categories.length} categorias restauradas`);
    }
    
    // Restaurar contas bancárias
    console.log('🏦 Restaurando contas bancárias...');
    if (backupData.bankAccounts && backupData.bankAccounts.length > 0) {
      for (const account of backupData.bankAccounts) {
        await prisma.bankAccount.create({
          data: {
            id: account.id,
            userId: userId,
            name: account.name,
            accountNumber: account.accountNumber,
            agency: account.agency,
            balance: account.balance,
            accountLimit: account.accountLimit,
            accountType: account.accountType,
            logoKey: account.logoKey,
            photoUrl: account.photoUrl,
            createdAt: new Date(account.createdAt),
            updatedAt: new Date(account.updatedAt),
            familyId: account.familyId
          }
        });
      }
      console.log(`✅ ${backupData.bankAccounts.length} contas bancárias restauradas`);
    }
    
    // Restaurar cartões de crédito
    console.log('💳 Restaurando cartões de crédito...');
    if (backupData.creditCards && backupData.creditCards.length > 0) {
      for (const card of backupData.creditCards) {
        await prisma.creditCard.create({
          data: {
            id: card.id,
            userId: userId,
            name: card.name,
            cardNumber: card.cardNumber,
            limit: card.limit,
            currentBalance: card.currentBalance,
            dueDay: card.dueDay,
            closingDay: card.closingDay,
            logoKey: card.logoKey,
            photoUrl: card.photoUrl,
            createdAt: new Date(card.createdAt),
            updatedAt: new Date(card.updatedAt),
            familyId: card.familyId
          }
        });
      }
      console.log(`✅ ${backupData.creditCards.length} cartões de crédito restaurados`);
    }
    
    // Restaurar veículos
    console.log('🚗 Restaurando veículos...');
    if (backupData.vehicles && backupData.vehicles.length > 0) {
      for (const vehicle of backupData.vehicles) {
        await prisma.vehicle.create({
          data: {
            id: vehicle.id,
            userId: userId,
            name: vehicle.name,
            brand: vehicle.brand,
            model: vehicle.model,
            year: vehicle.year,
            licensePlate: vehicle.licensePlate,
            plate: vehicle.plate,
            color: vehicle.color,
            purchaseOdometer: vehicle.purchaseOdometer,
            photoUrl: vehicle.photoUrl,
            logoKey: vehicle.logoKey,
            createdAt: new Date(vehicle.createdAt),
            updatedAt: new Date(vehicle.updatedAt),
            familyId: vehicle.familyId
          }
        });
      }
      console.log(`✅ ${backupData.vehicles.length} veículos restaurados`);
    }
    
    // Restaurar transações
    console.log('💰 Restaurando transações...');
    if (backupData.transactions && backupData.transactions.length > 0) {
      for (const transaction of backupData.transactions) {
        await prisma.transaction.create({
          data: {
            id: transaction.id,
            userId: userId,
            description: transaction.description,
            amount: transaction.amount,
            type: transaction.type,
            date: new Date(transaction.date),
            status: transaction.status,
            categoryId: transaction.categoryId,
            bankAccountId: transaction.bankAccountId,
            creditCardId: transaction.creditCardId,
            createdAt: new Date(transaction.createdAt),
            updatedAt: new Date(transaction.updatedAt),
            familyId: transaction.familyId
          }
        });
      }
      console.log(`✅ ${backupData.transactions.length} transações restauradas`);
    }
    
    // Restaurar previsões
    console.log('🔮 Restaurando previsões...');
    if (backupData.forecastItems && backupData.forecastItems.length > 0) {
      for (const forecast of backupData.forecastItems) {
        await prisma.forecastItem.create({
          data: {
            id: forecast.id,
            userId: userId,
            description: forecast.description,
            amount: forecast.amount,
            type: forecast.type,
            category: forecast.category,
            date: new Date(forecast.date),
            dueDate: forecast.dueDate ? new Date(forecast.dueDate) : null,
            creditCardId: forecast.creditCardId,
            explicitBankName: forecast.explicitBankName,
            bankAccountId: forecast.bankAccountId,
            isFixed: forecast.isFixed,
            installmentId: forecast.installmentId,
            currentInstallment: forecast.currentInstallment,
            totalInstallments: forecast.totalInstallments,
            createdAt: new Date(forecast.createdAt),
            updatedAt: new Date(forecast.updatedAt),
            familyId: forecast.familyId
          }
        });
      }
      console.log(`✅ ${backupData.forecastItems.length} previsões restauradas`);
    }
    
    // Restaurar despesas de veículos
    console.log('⛽ Restaurando despesas de veículos...');
    if (backupData.vehicleExpenses && backupData.vehicleExpenses.length > 0) {
      for (const expense of backupData.vehicleExpenses) {
        await prisma.vehicleExpense.create({
          data: {
            id: expense.id,
            userId: userId,
            vehicleId: expense.vehicleId,
            type: expense.type,
            description: expense.description,
            amount: expense.amount,
            date: new Date(expense.date),
            mileage: expense.mileage,
            location: expense.location,
            notes: expense.notes,
            createdAt: new Date(expense.createdAt),
            updatedAt: new Date(expense.updatedAt),
            familyId: expense.familyId
          }
        });
      }
      console.log(`✅ ${backupData.vehicleExpenses.length} despesas de veículos restauradas`);
    }
    
    console.log('');
    console.log('🎉 RESTAURAÇÃO CONCLUÍDA COM SUCESSO!');
    console.log('');
    console.log('📊 Resumo dos dados restaurados:');
    console.log(`   ✅ Contas bancárias: ${backupData.stats.bankAccounts}`);
    console.log(`   ✅ Cartões de crédito: ${backupData.stats.creditCards}`);
    console.log(`   ✅ Veículos: ${backupData.stats.vehicles}`);
    console.log(`   ✅ Transações: ${backupData.stats.transactions}`);
    console.log(`   ✅ Previsões: ${backupData.stats.forecasts}`);
    console.log(`   ✅ Despesas de veículos: ${backupData.stats.vehicleExpenses}`);
    console.log('');
    console.log('🔑 Credenciais para login:');
    console.log('   Email: chorstconsult@gmail.com');
    console.log('   Senha: Chorst@2025');
    console.log('');
    console.log('📝 Próximos passos:');
    console.log('   1. Faça login no sistema');
    console.log('   2. Verifique se todos os dados estão corretos');
    console.log('   3. Teste as funcionalidades principais');
    
  } catch (error) {
    console.error('❌ Erro durante a restauração:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreBackup();