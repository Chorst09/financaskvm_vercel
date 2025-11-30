import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkUser() {
  const email = 'admin@example.com';

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        googleDriveConnected: true,
        createdAt: true,
      },
    });

    if (user) {
      console.log('✅ Usuário encontrado:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('ID:', user.id);
      console.log('Email:', user.email);
      console.log('Nome:', user.name);
      console.log('Google Drive Conectado:', user.googleDriveConnected);
      console.log('Criado em:', user.createdAt);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      
      if (!user.googleDriveConnected) {
        console.log('✅ Modal de boas-vindas DEVE aparecer');
      } else {
        console.log('❌ Modal de boas-vindas NÃO vai aparecer');
      }
    } else {
      console.log('❌ Usuário não encontrado');
    }
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUser();
