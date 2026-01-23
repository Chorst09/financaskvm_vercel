import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testAPIs() {
  try {
    console.log('🔍 Testando dados no banco...\n');
    
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: { id: true, email: true, name: true }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log(`✅ Usuário: ${user.name} (${user.email})`);
    console.log(`   ID: ${user.id}\n`);
    
    // Buscar contas bancárias
    const bankAccounts = await prisma.bankAccount.findMany({
      where: { userId: user.id }
    });
    
    console.log(`💳 Contas Bancárias (${bankAccounts.length}):`);
    bankAccounts.forEach((account, i) => {
      console.log(`  ${i + 1}. ${account.name} - ${account.accountNumber}`);
      console.log(`     Balance: R$ ${account.balance}`);
      console.log(`     FamilyId: ${account.familyId || 'null'}`);
    });
    console.log('');
    
    // Buscar cartões de crédito
    const creditCards = await prisma.creditCard.findMany({
      where: { userId: user.id }
    });
    
    console.log(`💳 Cartões de Crédito (${creditCards.length}):`);
    creditCards.forEach((card, i) => {
      console.log(`  ${i + 1}. ${card.name} - ${card.cardNumber}`);
      console.log(`     Limite: R$ ${card.limit}`);
      console.log(`     Vencimento: dia ${card.dueDay}`);
      console.log(`     FamilyId: ${card.familyId || 'null'}`);
    });
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testAPIs();
