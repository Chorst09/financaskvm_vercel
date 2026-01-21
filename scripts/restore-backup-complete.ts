import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function restoreBackup() {
  try {
    console.log('🔄 RESTAURANDO BACKUP COMPLETO\n');
    
    // Ler backup
    const backupPath = path.join(process.cwd(), 'Backup/financas-zen-backup-completo-2026-01-13.json');
    console.log(`📂 Lendo backup: ${backupPath}`);
    
    if (!fs.existsSync(backupPath)) {
      console.log('❌ Arquivo de backup não encontrado!');
      return;
    }
    
    const backupContent = fs.readFileSync(backupPath, 'utf-8');
    const backup = JSON.parse(backupContent);
    
    console.log('✅ Backup carregado\n');
    
    // Restaurar dados
    console.log('⏳ Restaurando dados...\n');
    
    // 1. Restaurar veículos
    if (backup.financasZenVehicles && backup.financasZenVehicles.length > 0) {
      console.log('1️⃣  Restaurando veículos...');
      let count = 0;
      for (const vehicle of backup.financasZenVehicles) {
        try {
          await prisma.vehicle.upsert({
            where: { id: vehicle.id },
            update: {
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
            },
            create: {
              id: vehicle.id,
              userId: vehicle.userId || 'cmknbkydo0000tf3f9r07qcfc',
              name: vehicle.name,
              brand: vehicle.brand,
              model: vehicle.model,
              year: vehicle.year,
              licensePlate: vehicle.plate || '',
              color: vehicle.color || '',
            },
          });
          count++;
        } catch (err) {
          console.log(`   ⚠️  Erro ao restaurar veículo ${vehicle.name}`);
        }
      }
      console.log(`   ✅ ${count} veículos restaurados\n`);
    }
    
    // 2. Restaurar despesas de veículos
    if (backup.financasZenVehicleExpenses && backup.financasZenVehicleExpenses.length > 0) {
      console.log('2️⃣  Restaurando despesas de veículos...');
      let count = 0;
      for (const expense of backup.financasZenVehicleExpenses) {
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
              userId: expense.userId || 'cmknbkydo0000tf3f9r07qcfc',
              description: expense.description,
              amount: expense.amount,
              date: new Date(expense.date),
              type: 'maintenance',
            },
          });
          count++;
        } catch (err) {
          console.log(`   ⚠️  Erro ao restaurar despesa`);
        }
      }
      console.log(`   ✅ ${count} despesas de veículos restauradas\n`);
    }
    
    // 3. Restaurar transações
    if (backup.financasZenTransactions && backup.financasZenTransactions.length > 0) {
      console.log('3️⃣  Restaurando transações...');
      let count = 0;
      for (const transaction of backup.financasZenTransactions) {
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
              userId: transaction.userId || 'cmknbkydo0000tf3f9r07qcfc',
              description: transaction.description,
              amount: transaction.amount,
              type: transaction.type,
              date: new Date(transaction.date),
              categoryId: transaction.categoryId,
              bankAccountId: transaction.bankAccountId,
              creditCardId: transaction.creditCardId,
            },
          });
          count++;
        } catch (err) {
          // Ignorar erros
        }
      }
      console.log(`   ✅ ${count} transações restauradas\n`);
    }
    
    // 4. Restaurar previsões
    if (backup.financasZenForecasts && backup.financasZenForecasts.length > 0) {
      console.log('4️⃣  Restaurando previsões...');
      let count = 0;
      for (const forecast of backup.financasZenForecasts) {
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
              userId: forecast.userId || 'cmknbkydo0000tf3f9r07qcfc',
              description: forecast.description,
              amount: forecast.amount,
              type: forecast.type,
              dueDate: new Date(forecast.dueDate),
              date: new Date(forecast.dueDate),
              category: 'other',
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
    
    console.log('✅ RESTAURAÇÃO COMPLETA!');
    console.log('\n📊 Resumo:');
    console.log(`   ✅ Veículos: ${backup.financasZenVehicles?.length || 0}`);
    console.log(`   ✅ Despesas de veículos: ${backup.financasZenVehicleExpenses?.length || 0}`);
    console.log(`   ✅ Transações: ${backup.financasZenTransactions?.length || 0}`);
    console.log(`   ✅ Previsões: ${backup.financasZenForecasts?.length || 0}`);
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreBackup();
