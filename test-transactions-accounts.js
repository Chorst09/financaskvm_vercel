// Test para verificar transações e suas associações com contas
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testTransactionsAccounts() {
  try {
    console.log('🔍 Verificando transações e contas...');
    
    const userId = 'cmk2t9dep00005eiuri6el19b';
    
    // Buscar todas as contas
    const accounts = await prisma.bankAccount.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        balance: true,
        _count: {
          select: {
            transactions: true
          }
        }
      }
    });
    
    console.log(`📊 Contas encontradas: ${accounts.length}`);
    accounts.forEach(account => {
      console.log(`  - ${account.name}: R$ ${account.balance} (${account._count.transactions} transações)`);
    });
    
    // Buscar todas as transações
    const transactions = await prisma.transaction.findMany({
      where: { userId },
      select: {
        id: true,
        description: true,
        amount: true,
        type: true,
        bankAccountId: true,
        creditCardId: true,
        status: true,
        date: true
      },
      orderBy: { date: 'desc' },
      take: 10
    });
    
    console.log(`\n📝 Transações encontradas: ${transactions.length}`);
    console.log('Últimas 10 transações:');
    
    transactions.forEach(transaction => {
      const accountInfo = transaction.bankAccountId ? `Conta: ${transaction.bankAccountId.slice(-8)}` : 'Sem conta';
      const cardInfo = transaction.creditCardId ? `Cartão: ${transaction.creditCardId.slice(-8)}` : 'Sem cartão';
      const sign = transaction.type === 'income' ? '+' : '-';
      
      console.log(`  ${sign}R$ ${transaction.amount} - ${transaction.description}`);
      console.log(`    ${accountInfo} | ${cardInfo} | Status: ${transaction.status}`);
    });
    
    // Verificar transações sem conta associada
    const transactionsWithoutAccount = await prisma.transaction.count({
      where: {
        userId,
        bankAccountId: null,
        creditCardId: null
      }
    });
    
    console.log(`\n⚠️ Transações sem conta/cartão: ${transactionsWithoutAccount}`);
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testTransactionsAccounts();