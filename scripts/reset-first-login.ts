import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function resetFirstLogin(email: string) {
  try {
    const user = await prisma.user.update({
      where: { email },
      data: { 
        googleDriveConnected: false 
      },
    });

    console.log('✅ Status de primeiro login resetado para:', user.email);
    console.log('   googleDriveConnected:', user.googleDriveConnected);
  } catch (error) {
    console.error('❌ Erro ao resetar:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Pegar email da linha de comando
const email = process.argv[2];

if (!email) {
  console.error('❌ Por favor, forneça um email:');
  console.log('   npm run reset-first-login seu@email.com');
  process.exit(1);
}

resetFirstLogin(email);
