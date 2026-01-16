#!/usr/bin/env tsx

/**
 * Script simplificado para restaurar apenas transações
 */

import { prisma } from '../src/lib/prisma.ts';
import * as fs from 'fs';
import * as path from 'path';

async function restoreTransactions() {
  console.log('🔄 Restaurando transações...\n');

  // Ler backup
  const backupPath = path.join(process.cwd(), 'backup-complete.json');
  const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));

  console.log(`📊 ${backupData.transactions?.length || 0} transações no backup\n`);

  // Buscar usuário
  const user = await prisma.user.findUnique({
    where: { email: 'chorstconsult@gmail.com' }
  });

  if (!user) {
    console.log('❌ Usuário não encontrado. Faça login primeiro.');
    return;
  }

  // Buscar família do usuário
  const familyMember = await prisma.familyMember.findFirst({
    where: { userId: user.id }
  });

  if (!familyMember) {
    console.log('❌ Usuário não pertence a nenhuma família');
    return;
  }

  console.log(`✅ Usuário: ${user.name}`);
  console.log(`✅ Família ID: ${familyMember.familyId}\n`);

  // Restaurar transações
  if (backupData.transactions && backupData.transactions.length > 0) {
    console.log(`💸 Restaurando ${backupData.transactions.length} transações...\n`);
    let restored = 0;
    let skipped = 0;
    
    for (const transaction of backupData.transactions) {
      try {
        // Verificar se já existe
        const existing = await prisma.transaction.findUnique({
          where: { id: transaction.id }
        });

        if (existing) {
          console.log(`⏭️  Pulando: ${transaction.description} (já existe)`);
          skipped++;
          continue;
        }

        await prisma.transaction.create({
          data: {
            id: transaction.id,
            description: transaction.description,
            amount: transaction.amount,
            type: transaction.type,
            categoryId: null, // Remover category, usar categoryId
            date: new Date(transaction.date),
            bankAccountId: transaction.bankAccountId,
            creditCardId: transaction.creditCardId,
            status: transaction.status || 'paid',
            userId: user.id,
            familyId: familyMember.familyId,
            createdAt: transaction.createdAt ? new Date(transaction.createdAt) : new Date(),
            updatedAt: transaction.updatedAt ? new Date(transaction.updatedAt) : new Date(),
          }
        });
        console.log(`✅ ${transaction.description} - R$ ${transaction.amount}`);
        restored++;
      } catch (error: any) {
        console.log(`❌ Erro: ${transaction.description}`);
        console.log(`   Mensagem: ${error.message}`);
        if (error.meta) {
          console.log(`   Meta: ${JSON.stringify(error.meta)}`);
        }
      }
    }
    
    console.log(`\n📊 Resumo:`);
    console.log(`   Restauradas: ${restored}`);
    console.log(`   Puladas: ${skipped}`);
    console.log(`   Total: ${backupData.transactions.length}`);
  }

  console.log('\n✅ Restauração concluída!');
}

restoreTransactions()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ Erro:', error);
    process.exit(1);
  });
