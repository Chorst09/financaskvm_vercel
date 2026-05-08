/**
 * Script completo para criar banco e restaurar dados do backup D1
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import * as fs from 'fs';

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m'
};

function log(message: string, color: string = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

// Configuração do banco (usando credenciais do painel)
const ADMIN_DB_URL = 'postgresql://integratorcrm:senha@127.0.0.1:5432/postgres';
const TARGET_DB_URL = 'postgresql://integratorcrm:senha@127.0.0.1:5432/financaszen';

async function createDatabase() {
  log('\n🏗️  CRIANDO BANCO DE DADOS', colors.cyan + colors.bold);
  log('=' .repeat(50), colors.cyan);
  
  const adminPrisma = new PrismaClient({
    datasources: { db: { url: ADMIN_DB_URL } }
  });

  try {
    await adminPrisma.$connect();
    log('✅ Conectado ao PostgreSQL', colors.green);

    // Criar banco financaszen
    try {
      await adminPrisma.$executeRawUnsafe('CREATE DATABASE financaszen;');
      log('✅ Banco financaszen criado', colors.green);
    } catch (error) {
      if (error instanceof Error && error.message.includes('already exists')) {
        log('ℹ️  Banco financaszen já existe', colors.yellow);
      } else {
        throw error;
      }
    }

    await adminPrisma.$disconnect();
    return true;

  } catch (error) {
    log(`❌ Erro ao criar banco: ${error instanceof Error ? error.message : 'Erro desconhecido'}`, colors.red);
    await adminPrisma.$disconnect();
    return false;
  }
}

async function runMigrations() {
  log('\n🔄 EXECUTANDO MIGRAÇÕES', colors.cyan + colors.bold);
  log('=' .repeat(50), colors.cyan);
  
  const prisma = new PrismaClient({
    datasources: { db: { url: TARGET_DB_URL } }
  });

  try {
    await prisma.$connect();
    log('✅ Conectado ao banco financaszen', colors.green);
    
    // Executar migrações via Prisma
    log('ℹ️  Execute manualmente: DATABASE_URL="' + TARGET_DB_URL + '" npx prisma migrate deploy', colors.yellow);
    
    await prisma.$disconnect();
    return true;

  } catch (error) {
    log(`❌ Erro nas migrações: ${error instanceof Error ? error.message : 'Erro desconhecido'}`, colors.red);
    await prisma.$disconnect();
    return false;
  }
}

async function createAdminUser() {
  log('\n👤 CRIANDO USUÁRIO ADMIN', colors.cyan + colors.bold);
  log('=' .repeat(50), colors.cyan);
  
  const prisma = new PrismaClient({
    datasources: { db: { url: TARGET_DB_URL } }
  });

  try {
    await prisma.$connect();
    
    const hashedPassword = await bcrypt.hash('Admin@123', 10);
    
    const adminUser = await prisma.user.upsert({
      where: { email: 'chorstconsult@gmail.com' },
      update: {
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        licenseStatus: 'active'
      },
      create: {
        email: 'chorstconsult@gmail.com',
        name: 'Carlos Horst',
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        licenseStatus: 'active'
      }
    });

    log('✅ Usuário admin configurado', colors.green);
    log(`   ID: ${adminUser.id}`, colors.blue);
    log(`   Email: ${adminUser.email}`, colors.blue);
    log(`   Senha: Admin@123`, colors.blue);

    await prisma.$disconnect();
    return adminUser.id;

  } catch (error) {
    log(`❌ Erro ao criar usuário: ${error instanceof Error ? error.message : 'Erro desconhecido'}`, colors.red);
    await prisma.$disconnect();
    return null;
  }
}

async function restoreD1Backup(backupPath: string, adminUserId: string) {
  log('\n📦 RESTAURANDO BACKUP D1', colors.cyan + colors.bold);
  log('=' .repeat(50), colors.cyan);
  
  if (!fs.existsSync(backupPath)) {
    log(`❌ Arquivo de backup não encontrado: ${backupPath}`, colors.red);
    return false;
  }

  const prisma = new PrismaClient({
    datasources: { db: { url: TARGET_DB_URL } }
  });

  try {
    await prisma.$connect();
    
    const backup = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));
    log(`📊 Backup carregado: ${backup.metadata?.userEmail || 'Usuário desconhecido'}`, colors.blue);

    // Restaurar categorias primeiro
    if (backup.categories && backup.categories.length > 0) {
      log(`📋 Restaurando ${backup.categories.length} categorias...`, colors.blue);
      
      for (const category of backup.categories) {
        await prisma.category.upsert({
          where: { id: category.id },
          update: {
            name: category.name,
            type: category.type,
            color: category.color,
            icon: category.icon
          },
          create: {
            id: category.id,
            userId: adminUserId,
            name: category.name,
            type: category.type,
            color: category.color,
            icon: category.icon,
            createdAt: new Date(category.createdAt || Date.now()),
            updatedAt: new Date(category.updatedAt || Date.now())
          }
        });
      }
      log(`✅ ${backup.categories.length} categorias restauradas`, colors.green);
    }

    // Restaurar contas bancárias
    if (backup.bankAccounts && backup.bankAccounts.length > 0) {
      log(`🏦 Restaurando ${backup.bankAccounts.length} contas bancárias...`, colors.blue);
      
      for (const account of backup.bankAccounts) {
        await prisma.bankAccount.upsert({
          where: { id: account.id },
          update: {
            name: account.name,
            balance: parseFloat(account.balance) || 0
          },
          create: {
            id: account.id,
            userId: adminUserId,
            name: account.name,
            accountNumber: account.accountNumber || '',
            agency: account.agency || '',
            balance: parseFloat(account.balance) || 0,
            accountLimit: parseFloat(account.accountLimit) || 0,
            accountType: account.accountType || 'checking',
            createdAt: new Date(account.createdAt || Date.now()),
            updatedAt: new Date(account.updatedAt || Date.now())
          }
        });
      }
      log(`✅ ${backup.bankAccounts.length} contas restauradas`, colors.green);
    }

    // Restaurar cartões de crédito
    if (backup.creditCards && backup.creditCards.length > 0) {
      log(`💳 Restaurando ${backup.creditCards.length} cartões de crédito...`, colors.blue);
      
      for (const card of backup.creditCards) {
        await prisma.creditCard.upsert({
          where: { id: card.id },
          update: {
            name: card.name,
            limit: parseFloat(card.limit) || 0
          },
          create: {
            id: card.id,
            userId: adminUserId,
            name: card.name,
            cardNumber: card.cardNumber || '',
            limit: parseFloat(card.limit) || 0,
            currentBalance: parseFloat(card.currentBalance) || 0,
            dueDay: parseInt(card.dueDay) || 1,
            closingDay: parseInt(card.closingDay) || 1,
            createdAt: new Date(card.createdAt || Date.now()),
            updatedAt: new Date(card.updatedAt || Date.now())
          }
        });
      }
      log(`✅ ${backup.creditCards.length} cartões restaurados`, colors.green);
    }

    // Restaurar transações
    if (backup.transactions && backup.transactions.length > 0) {
      log(`💰 Restaurando ${backup.transactions.length} transações...`, colors.blue);
      
      for (const trans of backup.transactions) {
        await prisma.transaction.upsert({
          where: { id: trans.id },
          update: {
            description: trans.description,
            amount: parseFloat(trans.amount) || 0,
            type: trans.type,
            date: new Date(trans.date),
            status: trans.status || 'completed'
          },
          create: {
            id: trans.id,
            userId: adminUserId,
            description: trans.description,
            amount: parseFloat(trans.amount) || 0,
            type: trans.type,
            date: new Date(trans.date),
            status: trans.status || 'completed',
            categoryId: trans.categoryId,
            bankAccountId: trans.bankAccountId,
            creditCardId: trans.creditCardId,
            createdAt: new Date(trans.createdAt || Date.now()),
            updatedAt: new Date(trans.updatedAt || Date.now())
          }
        });
      }
      log(`✅ ${backup.transactions.length} transações restauradas`, colors.green);
    }

    await prisma.$disconnect();
    return true;

  } catch (error) {
    log(`❌ Erro ao restaurar backup: ${error instanceof Error ? error.message : 'Erro desconhecido'}`, colors.red);
    await prisma.$disconnect();
    return false;
  }
}

async function main() {
  log('🚀 SETUP COMPLETO DO BANCO DE PRODUÇÃO', colors.bold + colors.cyan);
  
  // Passo 1: Criar banco
  const dbCreated = await createDatabase();
  if (!dbCreated) {
    log('\n❌ Falha ao criar banco', colors.red + colors.bold);
    return;
  }

  // Passo 2: Executar migrações (manual)
  log('\n⚠️  AÇÃO MANUAL NECESSÁRIA:', colors.yellow + colors.bold);
  log('Execute este comando para aplicar as migrações:', colors.yellow);
  log(`DATABASE_URL="${TARGET_DB_URL}" npx prisma migrate deploy`, colors.cyan);
  log('\nApós executar as migrações, execute este script novamente com --restore-only', colors.yellow);
  
  // Se foi passado --restore-only, pular para restauração
  if (process.argv.includes('--restore-only')) {
    // Passo 3: Criar usuário admin
    const adminUserId = await createAdminUser();
    if (!adminUserId) {
      log('\n❌ Falha ao criar usuário admin', colors.red + colors.bold);
      return;
    }

    // Passo 4: Restaurar backup (se fornecido)
    const backupPath = process.argv.find(arg => arg.startsWith('--backup='))?.split('=')[1];
    if (backupPath) {
      const restored = await restoreD1Backup(backupPath, adminUserId);
      if (restored) {
        log('\n✅ SETUP COMPLETO COM SUCESSO!', colors.green + colors.bold);
        log('\n🔐 Credenciais de login:', colors.blue);
        log('   Email: chorstconsult@gmail.com', colors.cyan);
        log('   Senha: Admin@123', colors.cyan);
        log('   URL: https://financaszen.com.br', colors.cyan);
      }
    } else {
      log('\n✅ BANCO E USUÁRIO CONFIGURADOS!', colors.green + colors.bold);
      log('Para restaurar backup, execute:', colors.blue);
      log('npx tsx SCRIPTS/setup-and-restore-production.ts --restore-only --backup=caminho/para/backup.json', colors.cyan);
    }
  }
}

main().catch(console.error);