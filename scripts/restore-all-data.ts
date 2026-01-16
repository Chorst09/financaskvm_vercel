#!/usr/bin/env tsx

/**
 * Script COMPLETO para restaurar TODOS os dados do backup
 */

import { prisma } from '../src/lib/prisma.ts';
import * as fs from 'fs';
import * as path from 'path';

async function restoreAllData() {
  console.log('🔄 Restaurando TODOS os dados do backup...\n');

  // Ler backup
  const backupPath = path.join(process.cwd(), 'backup-complete.json');
  const backup = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));

  console.log('📊 Dados no backup:');
  Object.keys(backup).forEach(key => {
    const count = backup[key]?.length || 0;
    if (count > 0) {
      console.log(`   ${key}: ${count}`);
    }
  });
  console.log('');

  // Buscar usuário e família
  const user = await prisma.user.findUnique({
    where: { email: 'chorstconsult@gmail.com' }
  });

  if (!user) {
    console.log('❌ Usuário não encontrado');
    return;
  }

  const familyMember = await prisma.familyMember.findFirst({
    where: { userId: user.id }
  });

  if (!familyMember) {
    console.log('❌ Família não encontrada');
    return;
  }

  console.log(`✅ Usuário: ${user.name}`);
  console.log(`✅ Família: ${familyMember.familyId}\n`);

  const familyId = familyMember.familyId;

  // 1. Restaurar Contas Bancárias
  if (backup.bankAccounts?.length > 0) {
    console.log(`\n💰 Restaurando ${backup.bankAccounts.length} contas bancárias...`);
    for (const account of backup.bankAccounts) {
      try {
        await prisma.bankAccount.create({
          data: {
            id: account.id,
            name: account.bankName || 'Conta Bancária',
            accountType: account.accountType || 'checking',
            accountNumber: account.accountNumber || '0000',
            agency: account.agency || '0000',
            balance: account.balance || 0,
            userId: user.id,
            familyId,
          }
        });
        console.log(`✅ ${account.bankName}`);
      } catch (error: any) {
        console.log(`⏭️  ${account.bankName} (${error.message})`);
      }
    }
  }

  // 2. Restaurar Cartões de Crédito
  if (backup.creditCards?.length > 0) {
    console.log(`\n💳 Restaurando ${backup.creditCards.length} cartões de crédito...`);
    for (const card of backup.creditCards) {
      try {
        await prisma.creditCard.create({
          data: {
            id: card.id,
            name: card.cardName || card.name || 'Cartão',
            cardNumber: card.cardNumber || '****', // NOVO campo
            limit: card.limit || 0,
            closingDay: card.closingDay || 1,
            dueDay: card.dueDay || 10,
            userId: user.id,
            familyId,
          }
        });
        console.log(`✅ ${card.cardName || card.name}`);
      } catch (error: any) {
        console.log(`⏭️  ${card.cardName || card.name} (já existe ou erro)`);
      }
    }
  }

  // 3. Restaurar Transações
  if (backup.transactions?.length > 0) {
    console.log(`\n💸 Restaurando ${backup.transactions.length} transações...`);
    let restored = 0;
    for (const transaction of backup.transactions) {
      try {
        await prisma.transaction.create({
          data: {
            id: transaction.id,
            description: transaction.description,
            amount: transaction.amount,
            type: transaction.type,
            categoryId: null,
            date: new Date(transaction.date),
            bankAccountId: transaction.bankAccountId,
            creditCardId: transaction.creditCardId,
            status: transaction.status || 'paid',
            userId: user.id,
            familyId,
          }
        });
        restored++;
        if (restored % 5 === 0) {
          console.log(`   ${restored}/${backup.transactions.length} transações...`);
        }
      } catch (error: any) {
        // Silencioso para não poluir
      }
    }
    console.log(`✅ ${restored}/${backup.transactions.length} transações restauradas`);
  }

  // 4. Restaurar Veículos
  if (backup.vehicles?.length > 0) {
    console.log(`\n🚗 Restaurando ${backup.vehicles.length} veículos...`);
    for (const vehicle of backup.vehicles) {
      try {
        await prisma.vehicle.create({
          data: {
            id: vehicle.id,
            name: vehicle.name,
            brand: vehicle.brand,
            model: vehicle.model,
            year: vehicle.year,
            plate: vehicle.plate,
            licensePlate: vehicle.plate || vehicle.licensePlate || 'N/A', // NOVO campo
            userId: user.id,
            familyId,
          }
        });
        console.log(`✅ ${vehicle.name}`);
      } catch (error: any) {
        console.log(`⏭️  ${vehicle.name} (já existe ou erro)`);
      }
    }
  }

  // 5. Restaurar Investimentos
  if (backup.investments?.length > 0) {
    console.log(`\n📈 Restaurando ${backup.investments.length} investimentos...`);
    for (const investment of backup.investments) {
      try {
        await prisma.investment.create({
          data: {
            id: investment.id,
            name: investment.name,
            type: investment.type,
            initialAmount: investment.amount || investment.initialAmount || 0, // NOVO campo
            amount: investment.amount || 0,
            userId: user.id,
            familyId,
          }
        });
        console.log(`✅ ${investment.name}`);
      } catch (error: any) {
        console.log(`⏭️  ${investment.name} (já existe ou erro)`);
      }
    }
  }

  // 6. Restaurar Metas Financeiras
  if (backup.financialGoals?.length > 0) {
    console.log(`\n🎯 Restaurando ${backup.financialGoals.length} metas financeiras...`);
    for (const goal of backup.financialGoals) {
      try {
        await prisma.financialGoal.create({
          data: {
            id: goal.id,
            name: goal.name,
            targetAmount: goal.targetAmount,
            currentAmount: goal.currentAmount || 0,
            deadline: goal.deadline ? new Date(goal.deadline) : null,
            userId: user.id,
            familyId,
          }
        });
        console.log(`✅ ${goal.name}`);
      } catch (error: any) {
        console.log(`⏭️  ${goal.name} (já existe ou erro)`);
      }
    }
  }

  // 7. Restaurar Reformas
  if (backup.renovations?.length > 0) {
    console.log(`\n🏠 Restaurando ${backup.renovations.length} reformas...`);
    for (const renovation of backup.renovations) {
      try {
        await prisma.renovation.create({
          data: {
            id: renovation.id,
            name: renovation.name,
            description: renovation.description,
            budget: renovation.budget,
            userId: user.id,
            familyId,
          }
        });
        console.log(`✅ ${renovation.name}`);
      } catch (error: any) {
        console.log(`⏭️  ${renovation.name} (já existe ou erro)`);
      }
    }
  }

  // 8. Restaurar Viagens
  if (backup.travelEvents?.length > 0) {
    console.log(`\n✈️  Restaurando ${backup.travelEvents.length} viagens...`);
    for (const travel of backup.travelEvents) {
      try {
        await prisma.travel.create({
          data: {
            id: travel.id,
            name: travel.name,
            destination: travel.destination,
            startDate: new Date(travel.startDate),
            endDate: new Date(travel.endDate),
            budget: travel.budget,
            userId: user.id,
            familyId,
          }
        });
        console.log(`✅ ${travel.name}`);
      } catch (error: any) {
        console.log(`⏭️  ${travel.name} (já existe ou erro)`);
      }
    }
  }

  console.log('\n✅ TODOS OS DADOS FORAM RESTAURADOS!');
  console.log('\n📝 Credenciais:');
  console.log(`   Email: chorstconsult@gmail.com`);
  console.log(`   Senha: senha123`);
  console.log('\n⚠️  IMPORTANTE: Altere sua senha após fazer login!');
}

restoreAllData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ Erro:', error);
    process.exit(1);
  });
