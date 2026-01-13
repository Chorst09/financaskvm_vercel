// Test para verificar o role do usuário
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testUserRole() {
  try {
    console.log('🔍 Verificando role do usuário...');
    
    const userId = 'cmk2t9dep00005eiuri6el19b';
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        licenseStatus: true
      }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado');
      return;
    }
    
    console.log('👤 Dados do usuário:');
    console.log(`  Email: ${user.email}`);
    console.log(`  Nome: ${user.name}`);
    console.log(`  Role: ${user.role}`);
    console.log(`  Status: ${user.status}`);
    console.log(`  License Status: ${user.licenseStatus}`);
    
    if (user.role === 'admin') {
      console.log('✅ Usuário tem acesso de admin');
    } else {
      console.log('⚠️ Usuário NÃO tem acesso de admin');
      console.log('💡 Para dar acesso de admin, execute:');
      console.log(`   UPDATE users SET role = 'admin' WHERE id = '${userId}';`);
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testUserRole();