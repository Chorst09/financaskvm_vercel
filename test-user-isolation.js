// Test para verificar isolamento de dados entre usuários
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testUserIsolation() {
  try {
    console.log('🔍 Testando isolamento de dados entre usuários...');
    
    // Buscar todos os usuários
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        _count: {
          select: {
            transactions: true,
            bankAccounts: true,
            creditCards: true,
            forecastItems: true
          }
        }
      }
    });
    
    console.log(`📊 Total de usuários: ${users.length}`);
    
    for (const user of users) {
      console.log(`\n👤 Usuário: ${user.name} (${user.email})`);
      console.log(`  ID: ${user.id}`);
      console.log(`  Transações: ${user._count.transactions}`);
      console.log(`  Contas Bancárias: ${user._count.bankAccounts}`);
      console.log(`  Cartões de Crédito: ${user._count.creditCards}`);
      console.log(`  Previsões: ${user._count.forecastItems}`);
    }
    
    // Verificar se há dados sem userId (problema grave)
    const orphanTransactions = await prisma.transaction.count({
      where: { 
        OR: [
          { userId: null },
          { userId: '' }
        ]
      }
    });
    
    const orphanBankAccounts = await prisma.bankAccount.count({
      where: { 
        OR: [
          { userId: null },
          { userId: '' }
        ]
      }
    });
    
    const orphanCreditCards = await prisma.creditCard.count({
      where: { 
        OR: [
          { userId: null },
          { userId: '' }
        ]
      }
    });
    
    console.log(`\n⚠️ Dados órfãos (sem userId):`);
    console.log(`  Transações órfãs: ${orphanTransactions}`);
    console.log(`  Contas órfãs: ${orphanBankAccounts}`);
    console.log(`  Cartões órfãos: ${orphanCreditCards}`);
    
    if (orphanTransactions > 0 || orphanBankAccounts > 0 || orphanCreditCards > 0) {
      console.log('🚨 PROBLEMA CRÍTICO: Existem dados sem userId!');
    }
    
    // Verificar se há dados duplicados entre usuários
    const allTransactions = await prisma.transaction.findMany({
      select: {
        id: true,
        userId: true,
        description: true,
        amount: true
      }
    });
    
    const userTransactions = {};
    allTransactions.forEach(t => {
      if (!userTransactions[t.userId]) {
        userTransactions[t.userId] = [];
      }
      userTransactions[t.userId].push(t);
    });
    
    console.log(`\n📋 Distribuição de transações por usuário:`);
    Object.keys(userTransactions).forEach(userId => {
      const user = users.find(u => u.id === userId);
      console.log(`  ${user?.name || 'Usuário desconhecido'}: ${userTransactions[userId].length} transações`);
    });
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testUserIsolation();