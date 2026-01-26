import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function makeGabrielAdmin() {
  try {
    console.log('👤 Promovendo Gabriel a Admin...\n');
    
    const email = 'gabrielchorst@gmail.com';
    
    // Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      console.log('   Crie o usuário primeiro ou verifique o email.');
      return;
    }
    
    console.log('✅ Usuário encontrado:');
    console.log('   Nome:', user.name);
    console.log('   Email:', user.email);
    console.log('   Role atual:', user.role);
    console.log('   Status atual:', user.status);
    console.log('   Licença atual:', user.licenseStatus);
    console.log('');
    
    // Atualizar para admin
    const updatedUser = await prisma.user.update({
      where: { email },
      data: {
        role: 'admin',
        status: 'active',
        licenseStatus: 'active',
        emailVerified: user.emailVerified || new Date(),
      }
    });
    
    console.log('✅ Usuário promovido a ADMIN!');
    console.log('   Nome:', updatedUser.name);
    console.log('   Email:', updatedUser.email);
    console.log('   Role:', updatedUser.role);
    console.log('   Status:', updatedUser.status);
    console.log('   Licença:', updatedUser.licenseStatus);
    console.log('');
    console.log('🎉 Gabriel agora tem acesso total ao sistema!');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

makeGabrielAdmin();
