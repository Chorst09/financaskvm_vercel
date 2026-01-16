#!/usr/bin/env tsx

/**
 * Script para restaurar backup e criar estrutura de famílias
 */

import { prisma } from '../src/lib/prisma.ts';
import * as fs from 'fs';
import * as path from 'path';
import bcrypt from 'bcryptjs';

async function restoreBackup() {
  console.log('🔄 Restaurando backup...\n');

  // Ler backup
  const backupPath = path.join(process.cwd(), 'backup-complete.json');
  const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));

  console.log('📊 Dados no backup:');
  console.log(`   Transações: ${backupData.transactions?.length || 0}`);
  console.log(`   Contas bancárias: ${backupData.bankAccounts?.length || 0}`);
  console.log(`   Cartões de crédito: ${backupData.creditCards?.length || 0}`);
  console.log(`   Categorias: ${backupData.categories?.length || 0}`);
  console.log('');

  // 1. Criar/atualizar usuário principal
  console.log('👤 Criando/atualizando usuário principal...');
  const hashedPassword = await bcrypt.hash('senha123', 10);
  
  const user = await prisma.user.upsert({
    where: { email: 'chorstconsult@gmail.com' },
    update: {
      password: hashedPassword,
      status: 'active',
      licenseStatus: 'active',
      role: 'admin',
    },
    create: {
      email: 'chorstconsult@gmail.com',
      name: 'Carlos Horst',
      password: hashedPassword,
      status: 'active',
      licenseStatus: 'active',
      role: 'admin',
    }
  });
  console.log(`✅ Usuário: ${user.name} (${user.email})`);

  // 2. Criar família para o usuário
  console.log('\n👨‍👩‍👧‍👦 Criando família...');
  const family = await prisma.family.create({
    data: {
      name: `${user.name} - Família`,
      description: 'Família principal',
    }
  });
  console.log(`✅ Família criada: ${family.name}`);

  // 3. Adicionar usuário como membro da família
  await prisma.familyMember.create({
    data: {
      familyId: family.id,
      userId: user.id,
      role: 'owner',
      joinedAt: new Date(),
    }
  });
  console.log(`✅ Usuário adicionado à família como owner`);

  // 4. Restaurar contas bancárias
  if (backupData.bankAccounts && backupData.bankAccounts.length > 0) {
    console.log(`\n💰 Restaurando ${backupData.bankAccounts.length} contas bancárias...`);
    for (const account of backupData.bankAccounts) {
      await prisma.bankAccount.create({
        data: {
          id: account.id,
          name: account.name || `Conta ${account.type || 'Bancária'}`,
          type: account.type || 'checking',
          accountNumber: account.accountNumber || '0000',
          balance: account.balance || 0,
          userId: user.id,
          familyId: family.id, // NOVO
          logo: account.logo,
          createdAt: account.createdAt ? new Date(account.createdAt) : new Date(),
          updatedAt: account.updatedAt ? new Date(account.updatedAt) : new Date(),
        }
      });
    }
    console.log(`✅ ${backupData.bankAccounts.length} contas bancárias restauradas`);
  }

  // 5. Restaurar cartões de crédito
  if (backupData.creditCards && backupData.creditCards.length > 0) {
    console.log(`\n💳 Restaurando ${backupData.creditCards.length} cartões de crédito...`);
    for (const card of backupData.creditCards) {
      await prisma.creditCard.create({
        data: {
          id: card.id,
          name: card.name,
          limit: card.limit,
          closingDay: card.closingDay,
          dueDay: card.dueDay,
          userId: user.id,
          familyId: family.id, // NOVO
          createdAt: card.createdAt ? new Date(card.createdAt) : new Date(),
          updatedAt: card.updatedAt ? new Date(card.updatedAt) : new Date(),
        }
      });
    }
    console.log(`✅ ${backupData.creditCards.length} cartões de crédito restaurados`);
  }

  // 6. Restaurar categorias
  if (backupData.categories && backupData.categories.length > 0) {
    console.log(`\n📁 Restaurando ${backupData.categories.length} categorias...`);
    for (const category of backupData.categories) {
      await prisma.category.create({
        data: {
          id: category.id,
          name: category.name,
          type: category.type,
          color: category.color,
          icon: category.icon,
          userId: user.id,
          familyId: family.id, // NOVO
          createdAt: category.createdAt ? new Date(category.createdAt) : new Date(),
          updatedAt: category.updatedAt ? new Date(category.updatedAt) : new Date(),
        }
      });
    }
    console.log(`✅ ${backupData.categories.length} categorias restauradas`);
  }

  // 7. Restaurar transações
  if (backupData.transactions && backupData.transactions.length > 0) {
    console.log(`\n💸 Restaurando ${backupData.transactions.length} transações...`);
    let restored = 0;
    for (const transaction of backupData.transactions) {
      try {
        await prisma.transaction.create({
          data: {
            id: transaction.id,
            description: transaction.description,
            amount: transaction.amount,
            type: transaction.type,
            category: transaction.category,
            date: new Date(transaction.date),
            bankAccountId: transaction.bankAccountId,
            creditCardId: transaction.creditCardId,
            status: transaction.status || 'paid',
            userId: user.id,
            familyId: family.id, // NOVO
            createdAt: transaction.createdAt ? new Date(transaction.createdAt) : new Date(),
            updatedAt: transaction.updatedAt ? new Date(transaction.updatedAt) : new Date(),
          }
        });
        restored++;
      } catch (error: any) {
        console.log(`⚠️  Erro ao restaurar transação ${transaction.description}: ${error.message}`);
      }
    }
    console.log(`✅ ${restored}/${backupData.transactions.length} transações restauradas`);
  }

  console.log('\n✅ Backup restaurado com sucesso!');
  console.log('\n📝 Credenciais de acesso:');
  console.log(`   Email: chorstconsult@gmail.com`);
  console.log(`   Senha: senha123`);
  console.log('');
  console.log('⚠️  IMPORTANTE: Altere sua senha após fazer login!');
}

restoreBackup()
  .then(() => {
    console.log('\n✅ Processo concluído');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erro ao restaurar backup:', error);
    process.exit(1);
  });
