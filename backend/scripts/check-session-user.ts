import { prisma } from '../src/lib/prisma';

async function main() {
  console.log('📊 Verificando todos os usuários no banco:');
  
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      status: true,
    }
  });
  
  users.forEach(user => {
    console.log(`\n👤 Usuário:`);
    console.log(`   ID: ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Nome: ${user.name}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Status: ${user.status}`);
  });
  
  console.log('\n\n⚠️  IMPORTANTE:');
  console.log('Se você está tendo erro ao criar conta bancária,');
  console.log('faça LOGOUT e LOGIN novamente no sistema.');
  console.log('Sua sessão está usando um ID de usuário antigo.');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
