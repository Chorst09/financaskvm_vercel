import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function resetAdmin() {
  const email = 'admin@example.com';
  const newPassword = 'admin123'; // Altere esta senha!
  const name = 'Administrador';

  try {
    // Verificar se o usuário existe
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      // Atualizar senha do usuário existente
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      await prisma.user.update({
        where: { email },
        data: {
          password: hashedPassword,
          name, // Atualiza o nome também
          googleDriveConnected: false, // Reset para mostrar modal de boas-vindas
        },
      });

      console.log('✅ Senha do admin resetada com sucesso!');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('Email:', email);
      console.log('Nova Senha:', newPassword);
      console.log('ID:', existingUser.id);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('⚠️  IMPORTANTE: Altere a senha após o login!');
    } else {
      // Criar novo usuário admin se não existir
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      const admin = await prisma.user.create({
        data: {
          email,
          name,
          password: hashedPassword,
          googleDriveConnected: false,
        },
      });

      console.log('✅ Usuário admin criado com sucesso!');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('Email:', email);
      console.log('Senha:', newPassword);
      console.log('ID:', admin.id);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('⚠️  IMPORTANTE: Altere a senha após o primeiro login!');
    }
  } catch (error) {
    console.error('❌ Erro ao resetar admin:', error);
  } finally {
    await prisma.$disconnect();
  }
}

resetAdmin();
