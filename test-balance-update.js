// Test para verificar se o saldo está sendo atualizado corretamente
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testBalanceUpdate() {
  try {
    console.log('🔍 Testando atualização de saldo...');
    
    // Buscar uma conta bancária existente
    const account = await prisma.bankAccount.findFirst({
      where: {
        userId: 'cmk2t9dep00005eiuri6el19b' // Seu user ID
      },
      include: {
        transactions: {
          where: {
            status: 'completed'
          },
          select: {
            amount: true,
            type: true,
            description: true,
            date: true
          }
        }
      }
    });
    
    if (!account) {
      console.log('❌ Nenhuma conta encontrada');
      return;
    }
    
    console.log(`📊 Conta: ${account.name}`);
    console.log(`💰 Saldo atual no banco: R$ ${account.balance}`);
    console.log(`📝 Transações encontradas: ${account.transactions.length}`);
    
    // Calcular saldo manualmente
    let calculatedBalance = 0; // Assumindo saldo inicial 0
    
    account.transactions.forEach(transaction => {
      if (transaction.type === 'income') {
        calculatedBalance += transaction.amount;
        console.log(`  ➕ ${transaction.description}: +R$ ${transaction.amount}`);
      } else {
        calculatedBalance -= transaction.amount;
        console.log(`  ➖ ${transaction.description}: -R$ ${transaction.amount}`);
      }
    });
    
    console.log(`🧮 Saldo calculado: R$ ${calculatedBalance}`);
    console.log(`🔄 Diferença: R$ ${account.balance - calculatedBalance}`);
    
    if (Math.abs(account.balance - calculatedBalance) > 0.01) {
      console.log('⚠️ Saldo está desatualizado!');
    } else {
      console.log('✅ Saldo está correto!');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testBalanceUpdate();