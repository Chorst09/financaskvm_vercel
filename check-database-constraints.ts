import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkDatabaseConstraints() {
  try {
    console.log('🔍 Verificando constraints ocultas no banco...');
    
    // Verificar todas as constraints da tabela forecast_items
    const allConstraints = await prisma.$queryRaw`
      SELECT 
        tc.constraint_name,
        tc.constraint_type,
        tc.table_name,
        kcu.column_name,
        tc.is_deferrable,
        tc.initially_deferred
      FROM information_schema.table_constraints tc
      LEFT JOIN information_schema.key_column_usage kcu 
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      WHERE tc.table_name = 'forecast_items'
      AND tc.table_schema = 'public'
      ORDER BY tc.constraint_name;
    `;
    
    console.log('🔒 Todas as constraints:');
    console.table(allConstraints);
    
    // Verificar se há alguma constraint CHECK que menciona familyId
    const checkConstraints = await prisma.$queryRaw`
      SELECT 
        cc.constraint_name,
        cc.check_clause
      FROM information_schema.check_constraints cc
      JOIN information_schema.table_constraints tc 
        ON cc.constraint_name = tc.constraint_name
      WHERE tc.table_name = 'forecast_items'
      AND tc.table_schema = 'public';
    `;
    
    console.log('✅ Check constraints:');
    console.table(checkConstraints);
    
    // Verificar se há índices que mencionam familyId
    const indexes = await prisma.$queryRaw`
      SELECT 
        indexname,
        indexdef
      FROM pg_indexes
      WHERE tablename = 'forecast_items'
      AND schemaname = 'public';
    `;
    
    console.log('📊 Índices:');
    console.table(indexes);
    
    // Verificar se há alguma regra (rule) na tabela
    const rules = await prisma.$queryRaw`
      SELECT 
        rulename,
        definition
      FROM pg_rules
      WHERE tablename = 'forecast_items'
      AND schemaname = 'public';
    `;
    
    console.log('📋 Regras:');
    console.table(rules);
    
    // Tentar criar uma previsão diretamente via SQL
    console.log('🧪 Testando inserção direta via SQL...');
    
    const user = await prisma.user.findFirst();
    if (!user) {
      console.log('❌ Nenhum usuário encontrado');
      return;
    }
    
    const testId = 'test-' + Date.now();
    
    try {
      await prisma.$executeRaw`
        INSERT INTO forecast_items (
          id, "userId", description, amount, type, category, date, "createdAt", "updatedAt"
        ) VALUES (
          ${testId}, ${user.id}, 'TESTE SQL DIRETO', -100.0, 'expense', 'Teste', NOW(), NOW(), NOW()
        );
      `;
      
      console.log('✅ Inserção SQL direta funcionou!');
      
      // Verificar se foi inserido
      const inserted = await prisma.$queryRaw`
        SELECT * FROM forecast_items WHERE id = ${testId};
      `;
      
      console.log('📋 Registro inserido:');
      console.table(inserted);
      
      // Limpar o teste
      await prisma.$executeRaw`
        DELETE FROM forecast_items WHERE id = ${testId};
      `;
      
    } catch (sqlError) {
      console.error('❌ Erro na inserção SQL direta:', sqlError);
    }
    
  } catch (error) {
    console.error('❌ Erro na verificação:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabaseConstraints();