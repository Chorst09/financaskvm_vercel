import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testDirectAPI() {
  try {
    console.log('🧪 Testando criação direta de previsão...');
    
    // Buscar um usuário existente
    const user = await prisma.user.findFirst();
    if (!user) {
      console.log('❌ Nenhum usuário encontrado');
      return;
    }
    
    console.log('👤 Usuário encontrado:', user.email);
    
    // Tentar criar uma previsão diretamente
    const testForecast = {
      userId: user.id,
      description: 'TESTE DIRETO PRISMA - ' + new Date().toLocaleTimeString(),
      amount: -50.00,
      type: 'expense',
      category: 'Teste Direto',
      date: new Date(),
      isFixed: false
    };
    
    console.log('📝 Dados para criar:', testForecast);
    
    const createdForecast = await prisma.forecastItem.create({
      data: testForecast
    });
    
    console.log('✅ Previsão criada com sucesso:', createdForecast);
    
    // Verificar se foi salva
    const savedForecast = await prisma.forecastItem.findUnique({
      where: { id: createdForecast.id }
    });
    
    console.log('🔍 Previsão verificada no banco:', savedForecast);
    
  } catch (error) {
    console.error('❌ Erro no teste direto:', error);
    console.error('❌ Detalhes do erro:', error.message);
    console.error('❌ Stack trace:', error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testDirectAPI();