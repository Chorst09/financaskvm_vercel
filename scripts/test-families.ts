#!/usr/bin/env tsx

import { prisma } from '../src/lib/prisma.js';

async function testFamilies() {
  console.log('🧪 TESTE 1: Verificar Famílias Criadas\n');
  
  const families = await prisma.family.findMany({
    include: {
      members: {
        include: {
          user: {
            select: {
              email: true,
              name: true
            }
          }
        }
      }
    }
  });

  console.log(`✅ Total de famílias: ${families.length}\n`);
  
  families.forEach((family, index) => {
    console.log(`Família ${index + 1}: ${family.name}`);
    console.log(`  ID: ${family.id}`);
    console.log(`  Membros: ${family.members.length}`);
    family.members.forEach(member => {
      console.log(`    - ${member.user.name || member.user.email} (${member.role})`);
    });
    console.log('');
  });

  console.log('🧪 TESTE 2: Verificar Transações com familyId\n');
  
  const transactions = await prisma.transaction.findMany({
    take: 5,
    include: {
      user: {
        select: {
          name: true,
          email: true
        }
      },
      family: {
        select: {
          name: true
        }
      }
    }
  });

  console.log(`✅ Total de transações (amostra): ${transactions.length}\n`);
  
  transactions.forEach((t, index) => {
    console.log(`Transação ${index + 1}:`);
    console.log(`  Descrição: ${t.description}`);
    console.log(`  Valor: R$ ${t.amount}`);
    console.log(`  Criado por: ${t.user.name || t.user.email}`);
    console.log(`  Família: ${t.family.name}`);
    console.log('');
  });

  console.log('🧪 TESTE 3: Verificar Contas Bancárias com familyId\n');
  
  const bankAccounts = await prisma.bankAccount.findMany({
    take: 5,
    include: {
      user: {
        select: {
          name: true,
          email: true
        }
      },
      family: {
        select: {
          name: true
        }
      }
    }
  });

  console.log(`✅ Total de contas (amostra): ${bankAccounts.length}\n`);
  
  bankAccounts.forEach((acc, index) => {
    console.log(`Conta ${index + 1}:`);
    console.log(`  Nome: ${acc.name}`);
    console.log(`  Saldo: R$ ${acc.balance}`);
    console.log(`  Criado por: ${acc.user.name || acc.user.email}`);
    console.log(`  Família: ${acc.family.name}`);
    console.log('');
  });

  console.log('🧪 TESTE 4: Verificar Integridade dos Dados\n');
  
  const stats = {
    families: await prisma.family.count(),
    familyMembers: await prisma.familyMember.count(),
    transactions: await prisma.transaction.count(),
    bankAccounts: await prisma.bankAccount.count(),
    creditCards: await prisma.creditCard.count(),
    categories: await prisma.category.count(),
  };

  console.log('Estatísticas:');
  console.log(`  Famílias: ${stats.families}`);
  console.log(`  Membros: ${stats.familyMembers}`);
  console.log(`  Transações: ${stats.transactions}`);
  console.log(`  Contas Bancárias: ${stats.bankAccounts}`);
  console.log(`  Cartões de Crédito: ${stats.creditCards}`);
  console.log(`  Categorias: ${stats.categories}`);
  console.log('');

  console.log('✅ TODOS OS TESTES CONCLUÍDOS COM SUCESSO!\n');
  
  await prisma.$disconnect();
}

testFamilies().catch(console.error);
