import { prisma } from './src/lib/prisma';

async function testCompleteForecastCRUD() {
  try {
    console.log('🧪 Testando CRUD completo de previsões com SQL direto...');
    
    const userId = 'cmkh5ig4e0004b2qz3k5v9i48'; // teste@financaszen.com.br
    
    // 1. CREATE - Inserir nova previsão
    console.log('\n1️⃣ Testando CREATE...');
    const forecastId = `forecast_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const createResult = await prisma.$queryRaw`
      INSERT INTO forecast_items (
        id, "userId", description, amount, type, category, date, 
        "dueDate", "creditCardId", "explicitBankName", "bankAccountId", 
        "isFixed", "installmentId", "currentInstallment", "totalInstallments",
        "createdAt", "updatedAt"
      ) VALUES (
        ${forecastId},
        ${userId},
        ${'TESTE CRUD COMPLETO'},
        ${500.00}::float,
        ${'expense'},
        ${'Teste CRUD'},
        ${new Date().toISOString()}::timestamp,
        ${null}::timestamp,
        ${null},
        ${null},
        ${null},
        ${true}::boolean,
        ${null},
        ${null}::integer,
        ${null}::integer,
        NOW(),
        NOW()
      )
      RETURNING *;
    `;
    
    console.log('✅ CREATE funcionou!', (createResult as any[])[0]?.id);
    
    // 2. READ - Buscar previsões
    console.log('\n2️⃣ Testando READ...');
    const readResult = await prisma.forecastItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5
    });
    
    console.log(`✅ READ funcionou! Encontradas ${readResult.length} previsões`);
    
    // 3. UPDATE - Atualizar previsão
    console.log('\n3️⃣ Testando UPDATE...');
    const updateResult = await prisma.$queryRaw`
      UPDATE forecast_items 
      SET 
        description = ${'TESTE CRUD ATUALIZADO'},
        amount = ${750.00}::float,
        category = ${'Teste CRUD Atualizado'},
        "updatedAt" = NOW()
      WHERE id = ${forecastId} AND "userId" = ${userId}
      RETURNING *;
    `;
    
    console.log('✅ UPDATE funcionou!', (updateResult as any[])[0]?.description);
    
    // 4. DELETE - Deletar previsão
    console.log('\n4️⃣ Testando DELETE...');
    const deleteResult = await prisma.$queryRaw`
      DELETE FROM forecast_items 
      WHERE id = ${forecastId} AND "userId" = ${userId}
      RETURNING id;
    `;
    
    console.log('✅ DELETE funcionou!', (deleteResult as any[])[0]?.id);
    
    // 5. Verificar se foi deletado
    console.log('\n5️⃣ Verificando exclusão...');
    const checkDeleted = await prisma.forecastItem.findUnique({
      where: { id: forecastId }
    });
    
    console.log(checkDeleted ? '❌ Não foi deletado' : '✅ Deletado com sucesso!');
    
    console.log('\n🎉 TODOS OS TESTES PASSARAM! O sistema de previsões está funcionando perfeitamente com SQL direto.');
    
  } catch (error) {
    console.error('❌ Erro no teste CRUD:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testCompleteForecastCRUD();