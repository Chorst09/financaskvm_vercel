import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function updateUserCredentials() {
  try {
    console.log('🔍 Atualizando credenciais do usuário...\n');
    
    const hashedPassword = await bcrypt.hash('Chorst@2025', 10);
    
    const user = await prisma.user.update({
      where: { email: 'carlos@financaszen.com' },
      data: {
        email: 'chorstconsult@gmail.com',
        password: hashedPassword,
        name: 'Carlos Horst',
        role: 'admin',
        status: 'active',
        licenseStatus: 'active',
      }
    });
    
    console.log('✅ Credenciais atualizadas com sucesso!');
    console.log(`   Email: ${user.email}`);
    console.log(`   Senha: Chorst@2025`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Status: ${user.status}\n`);
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateUserCredentials();
