import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2];

  if (!email) {
    console.log('❌ Erro: Forneça um email');
    console.log('Uso: npx tsx scripts/make-admin.ts seu-email@exemplo.com');
    process.exit(1);
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.log(`❌ Usuário com email "${email}" não encontrado`);
      process.exit(1);
    }

    await prisma.user.update({
      where: { email },
      data: {
        role: 'admin',
        status: 'active',
        licenseStatus: 'active',
      },
    });

    console.log('✅ Usuário atualizado com sucesso!');
    console.log(`📧 Email: ${email}`);
    console.log(`👤 Nome: ${user.name}`);
    console.log(`🔑 Role: admin`);
    console.log(`✅ Status: active`);
    console.log('');
    console.log('Agora você pode acessar:');
    console.log('- http://localhost:3003/admin');
    console.log('- http://localhost:3003/admin/users');
    console.log('- http://localhost:3003/admin/licenses');
  } catch (error) {
    console.error('❌ Erro ao atualizar usuário:', error);
    process.exit(1);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
