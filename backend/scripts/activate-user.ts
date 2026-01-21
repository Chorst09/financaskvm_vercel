import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function activateUser(email: string) {
  try {
    console.log(`🔍 Procurando usuário: ${email}`);
    
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        licenseStatus: true,
        role: true
      }
    });

    if (!user) {
      console.log('❌ Usuário não encontrado');
      return;
    }

    console.log('👤 Usuário encontrado:', user);

    // Ativar usuário
    const updatedUser = await prisma.user.update({
      where: { email },
      data: {
        status: 'active',
        licenseStatus: 'active'
      }
    });

    console.log('✅ Usuário ativado com sucesso!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Email: ${updatedUser.email}`);
    console.log(`Nome: ${updatedUser.name}`);
    console.log(`Status: ${updatedUser.status}`);
    console.log(`Licença: ${updatedUser.licenseStatus}`);
    console.log(`Role: ${updatedUser.role}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('💡 Usuário pode fazer login agora!');

  } catch (error) {
    console.error('❌ Erro ao ativar usuário:', error);
  } finally {
    await prisma.$disconnect();
  }
}

const email = process.argv[2];
if (!email) {
  console.log('❌ Por favor, forneça o email do usuário');
  console.log('Uso: npm run activate-user <email>');
  process.exit(1);
}

activateUser(email);