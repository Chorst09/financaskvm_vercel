#!/usr/bin/env npx tsx

/**
 * Script para restaurar backup D1 no PostgreSQL de produção
 * Execute este script no servidor após o deploy
 */

import { PrismaClient } from '@prisma/client';
import { readFileSync } from 'fs';
import { join } from 'path';

const prisma = new PrismaClient();

interface BackupData {
  metadata: {
    exportDate: string;
    userId: string;
    userEmail: string;
    userName: string;
    version: string;
    source: string;
  };
  stats: any;
  transactions: any[];
  bankAccounts?: any[];
  creditCards?: any[];
  vehicles?: any[];
  forecasts?: any[];
  vehicleExpenses?: any[];
  categories?: any[];
  investments?: any[];
  financialGoals?: any[];
  goalContributions?: any[];
  scheduledMaintenances?: any[];
  renovations?: any[];
  renovationExpenses?: any[];
  suppliers?: any[];
  materials?: any[];
  simulatedRoutes?: any[];
  travels?: any[];
}

async function restoreBackup() {
  try {
    console.log('🔄 INICIANDO RESTAURAÇÃO DO BACKUP');
    console.log('==================================\n');

    // Conectar ao banco
    await prisma.$connect();
    console.log('✅ Conectado ao PostgreSQL');

    // Ler arquivo de backup
    const backupPath = join(process.cwd(), 'Backup', 'financas-zen-backup-2026-05-07-13-18-57.json');
    
    if (!require('fs').existsSync(backupPath)) {
      console.log('❌ Arquivo de backup não encontrado:', backupPath);
      console.log('📋 Certifique-se de que o arquivo está em: /root/financaskvm/Backup/');
      return;
    }

    const backupContent = readFileSync(backupPath, 'utf-8');
    const backup: BackupData = JSON.parse(backupContent);

    console.log('📊 Dados do backup:');
    console.log(`   Data: ${backup.metadata.exportDate}`);
    console.log(`   Usuário: ${backup.metadata.userName} (${backup.metadata.userEmail})`);
    console.log(`   Versão: ${backup.metadata.version}\n`);

    // Verificar se o usuário existe
    let user = await prisma.user.findUnique({
      where: { email: backup.metadata.userEmail }
    });

    if (!user) {
      console.log('👤 Criando usuário do backup...');
      user = await prisma.user.create({
        data: {
          id: backup.metadata.userId,
          email: backup.metadata.userEmail,
          name: backup.metadata.userName,
          role: 'admin',
          status: 'active',
          licenseStatus: 'active',
          password: '$2a$10$AlOqCHJgHaoSd8ZkimLPme8EWywIUKQY9GRmyQNmDOz1mZF/9utuC' // Admin@123
        }
      });
      console.log('✅ Usuário criado');
    } else {
      console.log('✅ Usuário já existe');
    }

    // Restaurar categorias
    if (backup.categories && backup.categories.length > 0) {
      console.log(`📂 Restaurando ${backup.categories.length} categorias...`);
      for (const category of backup.categories) {
        await prisma.category.upsert({
          where: { id: category.id },
          update: category,
          create: { ...category, userId: user.id }
        });
      }
      console.log('✅ Categorias restauradas');
    }

    // Restaurar contas bancárias
    if (backup.bankAccounts && backup.bankAccounts.length > 0) {
      console.log(`🏦 Restaurando ${backup.bankAccounts.length} contas bancárias...`);
      for (const account of backup.bankAccounts) {
        await prisma.bankAccount.upsert({
          where: { id: account.id },
          update: account,
          create: { ...account, userId: user.id }
        });
      }
      console.log('✅ Contas bancárias restauradas');
    }

    // Restaurar cartões de crédito
    if (backup.creditCards && backup.creditCards.length > 0) {
      console.log(`💳 Restaurando ${backup.creditCards.length} cartões de crédito...`);
      for (const card of backup.creditCards) {
        await prisma.creditCard.upsert({
          where: { id: card.id },
          update: card,
          create: { ...card, userId: user.id }
        });
      }
      console.log('✅ Cartões de crédito restaurados');
    }

    // Restaurar veículos
    if (backup.vehicles && backup.vehicles.length > 0) {
      console.log(`🚗 Restaurando ${backup.vehicles.length} veículos...`);
      for (const vehicle of backup.vehicles) {
        await prisma.vehicle.upsert({
          where: { id: vehicle.id },
          update: vehicle,
          create: { ...vehicle, userId: user.id }
        });
      }
      console.log('✅ Veículos restaurados');
    }

    // Restaurar transações
    if (backup.transactions && backup.transactions.length > 0) {
      console.log(`💰 Restaurando ${backup.transactions.length} transações...`);
      let restored = 0;
      for (const transaction of backup.transactions) {
        try {
          await prisma.transaction.upsert({
            where: { id: transaction.id },
            update: transaction,
            create: { ...transaction, userId: user.id }
          });
          restored++;
        } catch (error) {
          console.log(`⚠️  Erro na transação ${transaction.id}:`, error);
        }
      }
      console.log(`✅ ${restored} transações restauradas`);
    }

    // Restaurar previsões
    if (backup.forecasts && backup.forecasts.length > 0) {
      console.log(`📈 Restaurando ${backup.forecasts.length} previsões...`);
      let restored = 0;
      for (const forecast of backup.forecasts) {
        try {
          await prisma.forecast.upsert({
            where: { id: forecast.id },
            update: forecast,
            create: { ...forecast, userId: user.id }
          });
          restored++;
        } catch (error) {
          console.log(`⚠️  Erro na previsão ${forecast.id}:`, error);
        }
      }
      console.log(`✅ ${restored} previsões restauradas`);
    }

    // Restaurar gastos de veículos
    if (backup.vehicleExpenses && backup.vehicleExpenses.length > 0) {
      console.log(`⛽ Restaurando ${backup.vehicleExpenses.length} gastos de veículos...`);
      for (const expense of backup.vehicleExpenses) {
        await prisma.vehicleExpense.upsert({
          where: { id: expense.id },
          update: expense,
          create: { ...expense, userId: user.id }
        });
      }
      console.log('✅ Gastos de veículos restaurados');
    }

    // Restaurar metas financeiras
    if (backup.financialGoals && backup.financialGoals.length > 0) {
      console.log(`🎯 Restaurando ${backup.financialGoals.length} metas financeiras...`);
      for (const goal of backup.financialGoals) {
        await prisma.financialGoal.upsert({
          where: { id: goal.id },
          update: goal,
          create: { ...goal, userId: user.id }
        });
      }
      console.log('✅ Metas financeiras restauradas');
    }

    console.log('\n🎉 BACKUP RESTAURADO COM SUCESSO!');
    console.log('==================================');
    console.log(`✅ Usuário: ${user.email}`);
    console.log(`✅ Dados restaurados do backup de ${backup.metadata.exportDate}`);
    console.log('\n📋 Próximos passos:');
    console.log('1. Teste o login no site');
    console.log('2. Verifique se todos os dados estão corretos');
    console.log('3. Faça um backup de segurança do PostgreSQL');

  } catch (error) {
    console.error('❌ Erro durante a restauração:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  restoreBackup().catch(console.error);
}

export { restoreBackup };