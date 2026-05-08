/**
 * Script para criar todas as tabelas necessárias no banco financaszen
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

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
const DATABASE_URL = 'postgresql://financas:Double%40%402026@127.0.0.1:5432/financaszen?schema=public';

async function createTables() {
  log('\n🏗️  CRIANDO TABELAS NO BANCO FINANCASZEN', colors.cyan + colors.bold);
  log('=' .repeat(60), colors.cyan);
  
  const prisma = new PrismaClient({
    datasources: { db: { url: DATABASE_URL } }
  });

  try {
    await prisma.$connect();
    log('✅ Conectado ao banco financaszen', colors.green);

    // Executar migrações do Prisma
    log('\n🔄 Executando migrações do Prisma...', colors.blue);
    
    // Como não podemos executar prisma migrate deploy diretamente,
    // vamos criar as tabelas manualmente usando SQL
    
    log('📋 Criando tabela users...', colors.blue);
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "User" (
        "id" TEXT NOT NULL,
        "email" TEXT NOT NULL,
        "name" TEXT,
        "password" TEXT,
        "role" TEXT NOT NULL DEFAULT 'user',
        "status" TEXT NOT NULL DEFAULT 'active',
        "licenseStatus" TEXT NOT NULL DEFAULT 'active',
        "image" TEXT,
        "googleDriveConnected" BOOLEAN NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "User_pkey" PRIMARY KEY ("id")
      );
    `);
    
    await prisma.$executeRawUnsafe(`
      CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");
    `);

    log('📋 Criando tabela categories...', colors.blue);
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Category" (
        "id" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "type" TEXT NOT NULL,
        "color" TEXT,
        "icon" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
      );
    `);

    log('📋 Criando tabela bank_accounts...', colors.blue);
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "BankAccount" (
        "id" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "accountNumber" TEXT,
        "agency" TEXT,
        "balance" DECIMAL(65,30) NOT NULL DEFAULT 0,
        "accountLimit" DECIMAL(65,30) NOT NULL DEFAULT 0,
        "accountType" TEXT NOT NULL DEFAULT 'checking',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "BankAccount_pkey" PRIMARY KEY ("id")
      );
    `);

    log('📋 Criando tabela credit_cards...', colors.blue);
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "CreditCard" (
        "id" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "cardNumber" TEXT,
        "limit" DECIMAL(65,30) NOT NULL DEFAULT 0,
        "currentBalance" DECIMAL(65,30) NOT NULL DEFAULT 0,
        "dueDay" INTEGER NOT NULL DEFAULT 1,
        "closingDay" INTEGER NOT NULL DEFAULT 1,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "CreditCard_pkey" PRIMARY KEY ("id")
      );
    `);

    log('📋 Criando tabela transactions...', colors.blue);
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Transaction" (
        "id" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "description" TEXT NOT NULL,
        "amount" DECIMAL(65,30) NOT NULL,
        "type" TEXT NOT NULL,
        "date" TIMESTAMP(3) NOT NULL,
        "status" TEXT NOT NULL DEFAULT 'completed',
        "categoryId" TEXT,
        "bankAccountId" TEXT,
        "creditCardId" TEXT,
        "familyId" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Transaction_pkey" PRIMARY KEY ("id")
      );
    `);

    log('📋 Criando tabela vehicles...', colors.blue);
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Vehicle" (
        "id" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "brand" TEXT,
        "model" TEXT,
        "year" INTEGER,
        "plate" TEXT,
        "color" TEXT,
        "fuelType" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
      );
    `);

    log('📋 Criando tabela investments...', colors.blue);
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Investment" (
        "id" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "type" TEXT NOT NULL,
        "amount" DECIMAL(65,30) NOT NULL DEFAULT 0,
        "currentValue" DECIMAL(65,30) NOT NULL DEFAULT 0,
        "purchaseDate" TIMESTAMP(3) NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Investment_pkey" PRIMARY KEY ("id")
      );
    `);

    // Adicionar foreign keys
    log('🔗 Criando relacionamentos (foreign keys)...', colors.blue);
    
    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "Category" ADD CONSTRAINT "Category_userId_fkey" 
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
      `);
    } catch (e) { /* FK já existe */ }

    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "BankAccount" ADD CONSTRAINT "BankAccount_userId_fkey" 
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
      `);
    } catch (e) { /* FK já existe */ }

    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "CreditCard" ADD CONSTRAINT "CreditCard_userId_fkey" 
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
      `);
    } catch (e) { /* FK já existe */ }

    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_userId_fkey" 
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
      `);
    } catch (e) { /* FK já existe */ }

    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_categoryId_fkey" 
        FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
      `);
    } catch (e) { /* FK já existe */ }

    log('✅ Todas as tabelas criadas com sucesso!', colors.green);

    await prisma.$disconnect();
    return true;

  } catch (error) {
    log(`❌ Erro ao criar tabelas: ${error instanceof Error ? error.message : 'Erro desconhecido'}`, colors.red);
    await prisma.$disconnect();
    return false;
  }
}

async function createAdminUser() {
  log('\n👤 CRIANDO USUÁRIO ADMIN', colors.cyan + colors.bold);
  log('=' .repeat(60), colors.cyan);
  
  const prisma = new PrismaClient({
    datasources: { db: { url: DATABASE_URL } }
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

async function testConnection() {
  log('\n🔍 TESTANDO CONEXÃO E ESTRUTURA', colors.cyan + colors.bold);
  log('=' .repeat(60), colors.cyan);
  
  const prisma = new PrismaClient({
    datasources: { db: { url: DATABASE_URL } }
  });

  try {
    await prisma.$connect();
    
    // Testar se as tabelas existem
    const userCount = await prisma.user.count();
    const categoryCount = await prisma.category.count();
    const bankAccountCount = await prisma.bankAccount.count();
    const creditCardCount = await prisma.creditCard.count();
    const transactionCount = await prisma.transaction.count();

    log('📊 Estrutura do banco:', colors.blue);
    log(`   👥 Usuários: ${userCount}`, colors.green);
    log(`   📋 Categorias: ${categoryCount}`, colors.green);
    log(`   🏦 Contas Bancárias: ${bankAccountCount}`, colors.green);
    log(`   💳 Cartões de Crédito: ${creditCardCount}`, colors.green);
    log(`   💰 Transações: ${transactionCount}`, colors.green);

    await prisma.$disconnect();
    return true;

  } catch (error) {
    log(`❌ Erro no teste: ${error instanceof Error ? error.message : 'Erro desconhecido'}`, colors.red);
    await prisma.$disconnect();
    return false;
  }
}

async function main() {
  log('🚀 CONFIGURAÇÃO COMPLETA DO BANCO FINANCASZEN', colors.bold + colors.cyan);
  
  // Passo 1: Criar tabelas
  const tablesCreated = await createTables();
  if (!tablesCreated) {
    log('\n❌ Falha ao criar tabelas', colors.red + colors.bold);
    return;
  }

  // Passo 2: Criar usuário admin
  const adminUserId = await createAdminUser();
  if (!adminUserId) {
    log('\n❌ Falha ao criar usuário admin', colors.red + colors.bold);
    return;
  }

  // Passo 3: Testar estrutura
  const testPassed = await testConnection();
  if (!testPassed) {
    log('\n❌ Falha no teste de estrutura', colors.red + colors.bold);
    return;
  }

  log('\n✅ BANCO CONFIGURADO COM SUCESSO!', colors.green + colors.bold);
  log('=' .repeat(60), colors.green);
  log('\n🔐 Credenciais de login:', colors.blue);
  log('   Email: chorstconsult@gmail.com', colors.cyan);
  log('   Senha: Admin@123', colors.cyan);
  log('   URL: https://financaszen.com.br', colors.cyan);
  log('\n📋 Próximos passos:', colors.blue);
  log('   1. Reiniciar a aplicação: pm2 restart financaskvm', colors.yellow);
  log('   2. Testar login no site', colors.yellow);
  log('   3. Restaurar backup D1 se necessário', colors.yellow);
}

main().catch(console.error);