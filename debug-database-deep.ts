import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function debugDatabaseDeep() {
  try {
    console.log('🔍 Debug profundo do banco de dados...');
    
    // 1. Verificar se a tabela existe
    const tableExists = await prisma.$queryRaw`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'forecast_items'
      );
    `;
    console.log('📊 Tabela forecast_items existe:', tableExists);
    
    // 2. Verificar todas as colunas da tabela
    const columns = await prisma.$queryRaw`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'forecast_items' 
      AND table_schema = 'public'
      ORDER BY ordinal_position;
    `;
    console.log('📋 Colunas da tabela:');
    console.table(columns);
    
    // 3. Verificar se há alguma constraint relacionada a familyId
    const constraints = await prisma.$queryRaw`
      SELECT 
        tc.constraint_name, 
        tc.constraint_type,
        kcu.column_name
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu 
        ON tc.constraint_name = kcu.constraint_name
      WHERE tc.table_name = 'forecast_items' 
      AND tc.table_schema = 'public';
    `;
    console.log('🔒 Constraints da tabela:');
    console.table(constraints);
    
    // 4. Verificar se há triggers na tabela
    const triggers = await prisma.$queryRaw`
      SELECT trigger_name, event_manipulation, action_statement
      FROM information_schema.triggers
      WHERE event_object_table = 'forecast_items'
      AND event_object_schema = 'public';
    `;
    console.log('⚡ Triggers da tabela:');
    console.table(triggers);
    
    // 5. Tentar criar uma previsão simples
    console.log('🧪 Testando criação simples...');
    
    const user = await prisma.user.findFirst();
    if (!user) {
      console.log('❌ Nenhum usuário encontrado');
      return;
    }
    
    const testData = {
      userId: user.id,
      description: 'DEBUG DEEP TEST',
      amount: -10.00,
      type: 'expense',
      category: 'Debug',
      date: new Date()
    };
    
    console.log('📝 Dados para teste:', testData);
    
    const result = await prisma.forecastItem.create({
      data: testData
    });
    
    console.log('✅ Teste bem-sucedido:', result);
    
  } catch (error) {
    console.error('❌ Erro no debug profundo:', error);
    console.error('❌ Mensagem:', error.message);
    console.error('❌ Stack:', error.stack);
    
    // Se for erro do Prisma, vamos ver mais detalhes
    if (error.code) {
      console.error('❌ Código do erro:', error.code);
    }
    if (error.meta) {
      console.error('❌ Meta do erro:', error.meta);
    }
  } finally {
    await prisma.$disconnect();
  }
}

debugDatabaseDeep();