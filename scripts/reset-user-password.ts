import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function resetPassword() {
  const email = process.argv[2];
  const newPassword = process.argv[3] || 'admin123';

  if (!email) {
    console.error('❌ Uso: npm run reset-user-password <email> [senha]');
    console.error('   Exemplo: npm run reset-user-password chorstconsult@gmail.com minhasenha');
    process.exit(1);
  }

  try {
    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.error(`❌ Usuário com email "${email}" não encontrado!`);
      process.exit(1);
    }

    // Atualizar senha
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    await prisma.user.update({
      where: { email },
      data: {
        password: hashedPassword,
      },
    });

    console.log('');
    console.log('✅ Senha resetada com sucesso!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email:', email);
    console.log('Nome:', user.name);
    console.log('Nova Senha:', newPassword);
    console.log('ID:', user.id);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('💡 Você já pode fazer login com a nova senha!');
    console.log('');

  } catch (error) {
    console.error('❌ Erro ao resetar senha:', error);
  } finally {
    await prisma.$disconnect();
  }
}

resetPassword();
