import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testForecastDatabase() {
  try {
    console.log('🔍 Testando conexão com banco de dados...');
    
    // Primeiro, vamos verificar se conseguimos conectar
    await prisma.$connect();
    console.log('✅ Conexão com banco estabelecida');
    
    // Verificar se existe algum usuário para teste
    const users = await prisma.user.findMany({
      select: { id: true, email: true }
    });
    console.log('👥 Usuários encontrados:', users);
    
    if (users.length === 0) {
      console.log('❌ Nenhum usuário encontrado no banco');
      return;
    }
    
    const testUser = users[0];
    console.log('🧪 Usando usuário para teste:', testUser.email);
    
    // Tentar criar uma previsão de teste
    const testForecast = await prisma.forecastItem.create({
      data: {
        userId: testUser.id,
        description: 'Teste Direto no Banco',
        amount: -100.00,
        type: 'expense',
        category: 'Teste',
        date: new Date(),
        isFixed: false
      }
    });
    
    console.log('✅ Previsão criada diretamente no banco:', testForecast);
    
    // Verificar se a previsão foi salva
    const savedForecasts = await prisma.forecastItem.findMany({
      where: { userId: testUser.id },
      orderBy: { createdAt: 'desc' },
      take: 5
    });
    
    console.log('📊 Últimas 5 previsões do usuário:', savedForecasts);
    
    // Contar total de previsões
    const totalForecasts = await prisma.forecastItem.count({
      where: { userId: testUser.id }
    });
    
    console.log(`📈 Total de previsões do usuário: ${totalForecasts}`);
    
  } catch (error) {
    console.error('❌ Erro no teste:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testForecastDatabase();