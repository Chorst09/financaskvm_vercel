import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testNewTable() {
  try {
    console.log('🧪 Testando criação de nova tabela...');
    
    // Criar uma tabela de teste
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS test_forecasts (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        description TEXT NOT NULL,
        amount DOUBLE PRECISION NOT NULL,
        type TEXT NOT NULL,
        category TEXT NOT NULL,
        date TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    
    console.log('✅ Tabela de teste criada');
    
    // Tentar inserir dados na nova tabela
    const testId = 'test-new-' + Date.now();
    
    await prisma.$executeRaw`
      INSERT INTO test_forecasts (
        id, user_id, description, amount, type, category, date, created_at, updated_at
      ) VALUES (
        ${testId}, 'test-user', 'TESTE NOVA TABELA', -50.0, 'expense', 'Teste', NOW(), NOW(), NOW()
      );
    `;
    
    console.log('✅ Dados inseridos na nova tabela');
    
    // Verificar se foi inserido
    const result = await prisma.$queryRaw`
      SELECT * FROM test_forecasts WHERE id = ${testId};
    `;
    
    console.log('📋 Dados na nova tabela:');
    console.table(result);
    
    // Agora vamos tentar usar o Prisma Client na tabela original
    console.log('🧪 Testando Prisma Client na tabela original...');
    
    const user = await prisma.user.findFirst();
    if (!user) {
      console.log('❌ Nenhum usuário encontrado');
      return;
    }
    
    // Tentar criar usando apenas campos obrigatórios
    const minimalData = {
      userId: user.id,
      description: 'TESTE MINIMAL',
      amount: -25.0,
      type: 'expense',
      category: 'Teste',
      date: new Date()
    };
    
    console.log('📝 Dados mínimos:', minimalData);
    
    const forecast = await prisma.forecastItem.create({
      data: minimalData
    });
    
    console.log('✅ Previsão criada com dados mínimos:', forecast);
    
    // Limpar tabela de teste
    await prisma.$executeRaw`DROP TABLE IF EXISTS test_forecasts;`;
    console.log('🧹 Tabela de teste removida');
    
  } catch (error) {
    console.error('❌ Erro no teste:', error);
    console.error('❌ Código:', error.code);
    console.error('❌ Meta:', error.meta);
  } finally {
    await prisma.$disconnect();
  }
}

testNewTable();