#!/usr/bin/env node

const fs = require('fs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function restaurarBackup() {
  console.log('🔄 RESTAURANDO BACKUP - 2026-02-11');
  console.log('==================================');
  console.log('');

  const backupFile = './Backup/financas-zen-backup-2026-02-11.json';

  // Ler arquivo de backup
  console.log('📁 Lendo arquivo de backup...');
  const backupData = JSON.parse(fs.readFileSync(backupFile, 'utf8'));
  
  console.log('✅ Arquivo lido com sucesso');
  console.log('');
  console.log('📊 Estatísticas do backup:');
  console.log(`  • Transações: ${backupData.stats.transactions}`);
  console.log(`  • Contas bancárias: ${backupData.stats.bankAccounts}`);
  console.log(`  • Cartões de crédito: ${backupData.stats.creditCards}`);
  console.log(`  • Veículos: ${backupData.stats.vehicles}`);
  console.log(`  • Previsões: ${backupData.stats.forecasts}`);
  console.log(`  • Despesas de veículos: ${backupData.stats.vehicleExpenses}`);
  console.log(`  • Categorias: ${backupData.stats.categories}`);
  console.log(`  • Metas financeiras: ${backupData.stats.financialGoals}`);
  console.log('');

  try {
    // Criar usuário se não existir
    console.log('👤 Verificando usuário...');
    let user = await prisma.user.findUnique({
      where: { id: backupData.metadata.userId }
    });

    if (!user) {
      console.log('📝 Criando usuário...');
      user = await prisma.user.create({
        data: {
          id: backupData.metadata.userId,
          email: backupData.metadata.userEmail,
          name: 'Admin',
<<<<<<< HEAD
          password: '$2a$10$placeholder',
=======
          password: '$2a$10$placeholder', // Senha temporária
>>>>>>> 7c779cc (fix: corrigir sistema de backup e adicionar backup PostgreSQL)
          role: 'admin'
        }
      });
      console.log('✅ Usuário criado');
    } else {
      console.log('✅ Usuário já existe');
    }
    console.log('');

    // Restaurar categorias
    if (backupData.categories && backupData.categories.length > 0) {
      console.log('📂 Restaurando categorias...');
      for (const category of backupData.categories) {
        await prisma.category.upsert({
          where: { id: category.id },
          update: category,
          create: category
        });
      }
      console.log(`✅ ${backupData.categories.length} categorias restauradas`);
      console.log('');
    }

    // Restaurar contas bancárias
    if (backupData.bankAccounts && backupData.bankAccounts.length > 0) {
      console.log('🏦 Restaurando contas bancárias...');
      for (const account of backupData.bankAccounts) {
        await prisma.bankAccount.upsert({
          where: { id: account.id },
          update: account,
          create: account
        });
      }
      console.log(`✅ ${backupData.bankAccounts.length} contas bancárias restauradas`);
      console.log('');
    }

    // Restaurar cartões de crédito
    if (backupData.creditCards && backupData.creditCards.length > 0) {
      console.log('💳 Restaurando cartões de crédito...');
      for (const card of backupData.creditCards) {
        await prisma.creditCard.upsert({
          where: { id: card.id },
          update: card,
          create: card
        });
      }
      console.log(`✅ ${backupData.creditCards.length} cartões de crédito restaurados`);
      console.log('');
    }

    // Restaurar veículos
    if (backupData.vehicles && backupData.vehicles.length > 0) {
      console.log('🚗 Restaurando veículos...');
      for (const vehicle of backupData.vehicles) {
        await prisma.vehicle.upsert({
          where: { id: vehicle.id },
          update: vehicle,
          create: vehicle
        });
      }
      console.log(`✅ ${backupData.vehicles.length} veículos restaurados`);
      console.log('');
    }

    // Restaurar transações
    if (backupData.transactions && backupData.transactions.length > 0) {
      console.log('💰 Restaurando transações...');
      for (const transaction of backupData.transactions) {
        await prisma.transaction.upsert({
          where: { id: transaction.id },
          update: transaction,
          create: transaction
        });
      }
      console.log(`✅ ${backupData.transactions.length} transações restauradas`);
      console.log('');
    }

    // Restaurar despesas de veículos
    if (backupData.vehicleExpenses && backupData.vehicleExpenses.length > 0) {
      console.log('⛽ Restaurando despesas de veículos...');
      for (const expense of backupData.vehicleExpenses) {
        await prisma.vehicleExpense.upsert({
          where: { id: expense.id },
          update: expense,
          create: expense
        });
      }
      console.log(`✅ ${backupData.vehicleExpenses.length} despesas de veículos restauradas`);
      console.log('');
    }

    // Restaurar previsões
    if (backupData.forecasts && backupData.forecasts.length > 0) {
      console.log('📊 Restaurando previsões...');
      for (const forecast of backupData.forecasts) {
        await prisma.forecast.upsert({
          where: { id: forecast.id },
          update: forecast,
          create: forecast
        });
      }
      console.log(`✅ ${backupData.forecasts.length} previsões restauradas`);
      console.log('');
    }

    // Restaurar metas financeiras
    if (backupData.financialGoals && backupData.financialGoals.length > 0) {
      console.log('🎯 Restaurando metas financeiras...');
      for (const goal of backupData.financialGoals) {
        await prisma.financialGoal.upsert({
          where: { id: goal.id },
          update: goal,
          create: goal
        });
      }
      console.log(`✅ ${backupData.financialGoals.length} metas financeiras restauradas`);
      console.log('');
    }

    // Restaurar investimentos
    if (backupData.investments && backupData.investments.length > 0) {
      console.log('📈 Restaurando investimentos...');
      for (const investment of backupData.investments) {
        await prisma.investment.upsert({
          where: { id: investment.id },
          update: investment,
          create: investment
        });
      }
      console.log(`✅ ${backupData.investments.length} investimentos restaurados`);
      console.log('');
    }

    console.log('==================================');
    console.log('✅ BACKUP RESTAURADO COM SUCESSO!');
    console.log('==================================');
    console.log('');
    console.log('🌐 Acesse: http://72.60.195.200');
    console.log('📧 Email: ' + backupData.metadata.userEmail);
    console.log('🔑 Senha: Use a recuperação de senha se necessário');
    console.log('');

  } catch (error) {
    console.error('❌ Erro ao restaurar backup:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

restaurarBackup();
