import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function makeAdmin() {
  const email = 'admin@example.com';

  try {
    const user = await prisma.user.update({
      where: { email },
      data: {
        role: 'admin',
        status: 'active',
      },
    });

    console.log('✅ Usuário atualizado para admin:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email:', user.email);
    console.log('Nome:', user.name);
    console.log('Role:', user.role);
    console.log('Status:', user.status);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

makeAdmin();
