import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('📋 Listando todos os usuários:\n');

  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      status: true,
    },
  });

  if (users.length === 0) {
    console.log('❌ Nenhum usuário encontrado no banco de dados');
    console.log('Crie um usuário em: http://localhost:3003/auth/signup');
    return;
  }

  users.forEach((user, index) => {
    console.log(`${index + 1}. ${user.name || 'Sem nome'}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Status: ${user.status}`);
    console.log('');
  });

  // Pegar o primeiro usuário e tornar admin
  const firstUser = users[0];
  
  console.log(`🔧 Tornando o primeiro usuário (${firstUser.email}) admin...\n`);

  await prisma.user.update({
    where: { id: firstUser.id },
    data: {
      role: 'admin',
      status: 'active',
      licenseStatus: 'active',
    },
  });

  console.log('✅ Usuário atualizado com sucesso!');
  console.log(`📧 Email: ${firstUser.email}`);
  console.log(`👤 Nome: ${firstUser.name}`);
  console.log(`🔑 Role: admin`);
  console.log(`✅ Status: active`);
  console.log('');
  console.log('🎯 PRÓXIMOS PASSOS:');
  console.log('1. Faça logout: http://localhost:3003/api/auth/signout');
  console.log('2. Faça login novamente com: ' + firstUser.email);
  console.log('3. O menu "ADMINISTRAÇÃO" aparecerá no sidebar');
  console.log('4. Acesse: http://localhost:3003/admin/users');
}

main()
  .catch((e) => {
    console.error('❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
