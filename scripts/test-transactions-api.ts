import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testTransactionsAPI() {
  try {
    console.log('🔍 Testando API de transações...\n');
    
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log(`✅ Usuário: ${user.email}\n`);
    
    // Tentar buscar transações como a API faz
    console.log('📥 Buscando transações com include...');
    try {
      const transactions = await prisma.transaction.findMany({
        where: { userId: user.id },
        include: {
          category: true,
          bankAccount: true,
          creditCard: true,
        },
        orderBy: { date: 'desc' },
        take: 5,
      });
      
      console.log(`✅ ${transactions.length} transações encontradas\n`);
      
      transactions.forEach((t, i) => {
        console.log(`${i + 1}. ${t.description}`);
        console.log(`   Valor: R$ ${t.amount}`);
        console.log(`   Tipo: ${t.type}`);
        console.log(`   Data: ${t.date.toLocaleDateString('pt-BR')}`);
        console.log(`   CategoryId: ${t.categoryId || 'null'}`);
        console.log(`   Category: ${t.category?.name || 'null'}`);
        console.log(`   BankAccountId: ${t.bankAccountId || 'null'}`);
        console.log(`   CreditCardId: ${t.creditCardId || 'null'}`);
        console.log('');
      });
      
    } catch (error: any) {
      console.error('❌ Erro ao buscar transações:', error.message);
      console.error('Stack:', error.stack);
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testTransactionsAPI();
