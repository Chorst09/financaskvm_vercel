import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
});

async function main() {
  try {
    console.log('🔍 TESTANDO CONEXÃO COM PRISMA\n');
    
    console.log('📊 Informações da Conexão:');
    console.log(`   DATABASE_URL: ${process.env.DATABASE_URL?.substring(0, 50)}...`);
    
    // Testar conexão
    console.log('\n⏳ Conectando ao banco de dados...');
    const result = await prisma.$queryRaw`SELECT 1 as connected`;
    console.log('✅ Conexão bem-sucedida!');
    
    // Contar usuários
    console.log('\n📋 Contando usuários...');
    const userCount = await prisma.user.count();
    console.log(`   Total de usuários: ${userCount}`);
    
    // Buscar usuário específico
    console.log('\n🔍 Buscando usuário admin...');
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: { id: true, email: true, name: true },
    });
    
    if (user) {
      console.log('   ✅ Usuário encontrado:');
      console.log(`      Email: ${user.email}`);
      console.log(`      Nome: ${user.name}`);
    } else {
      console.log('   ❌ Usuário não encontrado');
    }
    
    console.log('\n✅ PRISMA FUNCIONANDO CORRETAMENTE');
    
  } catch (error) {
    console.error('❌ ERRO NA CONEXÃO:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
