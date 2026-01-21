import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function restoreAllComplete() {
  try {
    console.log('🔄 RESTAURANDO TODOS OS DADOS (COMPLETO)\n');
    
    // Usar o userId do backup
    const userId = 'cmkh5ig4e0004b2qz3k5v9i48';
    
    // Verificar se o usuário existe, se não, usar o admin
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const targetUserId = user ? userId : 'cmknbkydo0000tf3f9r07qcfc';
    
    // 1. Limpar dados antigos
    console.log('🗑️  Limpando dados antigos...');
    await prisma.transaction.deleteMany({ where: { userId: targetUserId } });
    await prisma.forecastItem.deleteMany({ where: { userId: targetUserId } });
    await prisma.vehicleExpense.deleteMany({});
    await prisma.vehicle.deleteMany({ where: { userId: targetUserId } });
    console.log('✅ Dados antigos removidos\n');
    
    // 2. Restaurar veículos do backup completo
    console.log('1️⃣  Restaurando veículos...');
    const vehicleBackupPath = path.join(process.cwd(), 'Backup/financas-zen-backup-completo-2026-01-13.json');
    const vehicleBackup = JSON.parse(fs.readFileSync(vehicleBackupPath, 'utf-8'));
    
    let vehicleCount = 0;
    if (vehicleBackup.financasZenVehicles) {
      for (const vehicle of vehicleBackup.financasZenVehicles) {
        try {
          await prisma.vehicle.create({
            data: {
              id: vehicle.id,
              userId: targetUserId,
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              licensePlate: vehicle.plate || '',
              color: vehicle.color || '',
            },
          });
          vehicleCount++;
        } catch (err) {
          // Ignorar duplicatas
        }
      }
    }
    console.log(`   ✅ ${vehicleCount} veículos restaurados\n`);
    
    // 3. Restaurar despesas de veículos
    console.log('2️⃣  Restaurando despesas de veículos...');
    let expenseCount = 0;
    if (vehicleBackup.financasZenVehicleExpenses) {
      for (const expense of vehicleBackup.financasZenVehicleExpenses) {
        try {
          await prisma.vehicleExpense.create({
            data: {
              id: expense.id,
              vehicleId: expense.vehicleId,
              userId: targetUserId,
              description: expense.description,
              amount: expense.amount,
              date: new Date(expense.date),
              type: 'maintenance',
            },
          });
          expenseCount++;
        } catch (err) {
          // Ignorar duplicatas
        }
      }
    }
    console.log(`   ✅ ${expenseCount} despesas de veículos restauradas\n`);
    
    // 4. Restaurar transações do backup recente
    console.log('3️⃣  Restaurando transações...');
    const transactionBackupPath = path.join(process.cwd(), 'public/Backup/backup-full-2026-01-20T13-39-14.json');
    const transactionBackup = JSON.parse(fs.readFileSync(transactionBackupPath, 'utf-8'));
    
    let transactionCount = 0;
    if (transactionBackup.transactions) {
      for (const transaction of transactionBackup.transactions) {
        try {
          await prisma.transaction.create({
            data: {
              id: transaction.id,
              userId: transaction.userId || targetUserId,
              description: transaction.description,
              amount: transaction.amount,
              type: transaction.type,
              date: new Date(transaction.date),
              categoryId: transaction.categoryId,
              bankAccountId: transaction.bankAccountId,
              creditCardId: transaction.creditCardId,
            },
          });
          transactionCount++;
        } catch (err) {
          // Ignorar duplicatas
        }
      }
    }
    console.log(`   ✅ ${transactionCount} transações restauradas\n`);
    
    // 5. Restaurar previsões
    console.log('4️⃣  Restaurando previsões...');
    let forecastCount = 0;
    if (transactionBackup.forecastItems) {
      for (const forecast of transactionBackup.forecastItems) {
        try {
          await prisma.forecastItem.create({
            data: {
              id: forecast.id,
              userId: forecast.userId || targetUserId,
              description: forecast.description,
              amount: forecast.amount,
              type: forecast.type,
              dueDate: new Date(forecast.dueDate),
              date: new Date(forecast.dueDate),
              category: forecast.category || 'other',
              installmentId: forecast.installmentId,
            },
          });
          forecastCount++;
        } catch (err) {
          // Ignorar duplicatas
        }
      }
    }
    console.log(`   ✅ ${forecastCount} previsões restauradas\n`);
    
    console.log('✅ RESTAURAÇÃO COMPLETA!');
    console.log('\n📊 Resumo Final:');
    console.log(`   ✅ Veículos: ${vehicleCount}`);
    console.log(`   ✅ Despesas de veículos: ${expenseCount}`);
    console.log(`   ✅ Transações: ${transactionCount}`);
    console.log(`   ✅ Previsões: ${forecastCount}`);
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreAllComplete();
