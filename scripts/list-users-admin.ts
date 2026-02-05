import { prisma } from '../src/lib/prisma';

async function listUsers() {
  try {
    console.log('\n📋 Listando usuários do sistema...\n');
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });
    
    if (users.length === 0) {
      console.log('❌ Nenhum usuário encontrado');
      process.exit(0);
    }
    
    console.log(`✅ Total de usuários: ${users.length}\n`);
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name || 'Sem nome'}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Status: ${user.status || 'N/A'}`);
      console.log(`   Criado: ${user.createdAt.toLocaleDateString('pt-BR')}`);
      console.log('');
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

listUsers();
