// Teste de criação de conta bancária
const { PrismaClient } = require('@prisma/client');

async function testCreateAccount() {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔍 Testando criação de conta...');
    
    const testUserId = 'cmk2t9dep00005eiuri6el19b';
    
    // Dados de teste
    const accountData = {
      userId: testUserId,
      name: 'Conta Teste',
      accountNumber: '12345-6',
      agency: '1234',
      balance: 1000.50,
      accountLimit: 500.00,
      accountType: 'corrente',
      logoKey: null,
      photoUrl: null
    };
    
    console.log('📝 Dados da conta:', accountData);
    
    // Tentar criar
    const account = await prisma.bankAccount.create({
      data: accountData
    });
    
    console.log('✅ Conta criada com sucesso:', account);
    
    // Buscar novamente para confirmar
    const accounts = await prisma.bankAccount.findMany({
      where: { userId: testUserId }
    });
    
    console.log(`✅ Total de contas: ${accounts.length}`);
    
  } catch (error) {
    console.error('❌ Erro ao criar conta:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testCreateAccount();