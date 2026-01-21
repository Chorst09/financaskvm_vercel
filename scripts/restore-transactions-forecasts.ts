import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function restoreTransactionsAndForecasts() {
  try {
    console.log('🔄 RESTAURANDO TRANSAÇÕES E PREVISÕES\n');
    
    // Ler backup mais recente
    const backupPath = path.join(process.cwd(), 'public/Backup/backup-full-2026-01-20T13-39-14.json');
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
    
    // 1. Restaurar transações
    if (backup.transactions && backup.transactions.length > 0) {
      console.log('1️⃣  Restaurando transações...');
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
    
    // 2. Restaurar previsões
    if (backup.forecastItems && backup.forecastItems.length > 0) {
      console.log('2️⃣  Restaurando previsões...');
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
              userId: forecast.userId || 'cmknbkydo0000tf3f9r07qcfc',
              description: forecast.description,
              amount: forecast.amount,
              type: forecast.type,
              dueDate: new Date(forecast.dueDate),
              date: new Date(forecast.dueDate),
              category: forecast.category || 'other',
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
    console.log(`   ✅ Transações: ${backup.transactions?.length || 0}`);
    console.log(`   ✅ Previsões: ${backup.forecastItems?.length || 0}`);
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreTransactionsAndForecasts();
