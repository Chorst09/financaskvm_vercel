// Teste simples da API de contas bancárias
const { PrismaClient } = require('@prisma/client');

async function testBankAccountAPI() {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔍 Testando conexão com banco...');
    
    // Testar se consegue conectar
    await prisma.$connect();
    console.log('✅ Conexão com banco OK');
    
    // Verificar se existe usuário de teste
    const testUserId = 'cmk2t9dep00005eiuri6el19b'; // ID do usuário do debug
    
    const user = await prisma.user.findUnique({
      where: { id: testUserId }
    });
    
    if (user) {
      console.log('✅ Usuário encontrado:', user.email);
      
      // Testar busca de contas
      const accounts = await prisma.bankAccount.findMany({
        where: { userId: testUserId },
        include: {
          transactions: {
            select: { id: true }
          }
        }
      });
      
      console.log(`✅ Encontradas ${accounts.length} contas bancárias`);
      accounts.forEach(account => {
        console.log(`  - ${account.name} (${account.accountNumber})`);
      });
      
    } else {
      console.log('❌ Usuário não encontrado');
    }
    
  } catch (error) {
    console.error('❌ Erro no teste:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testBankAccountAPI();