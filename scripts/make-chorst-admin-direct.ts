import { prisma } from '../src/lib/prisma';

async function makeAdmin() {
  try {
    console.log('🔐 Atualizando Chorst para Admin...\n');
    
    const user = await prisma.user.findUnique({
      where: { email: 'chorst@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado');
      process.exit(1);
    }
    
    console.log('📧 Usuário encontrado:');
    console.log(`   Email: ${user.email}`);
    console.log(`   Nome: ${user.name}`);
    console.log(`   Role Atual: ${user.role}\n`);
    
    if (user.role === 'admin') {
      console.log('✅ Usuário já é admin!');
      process.exit(0);
    }
    
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { role: 'admin' }
    });
    
    console.log('✅ Usuário atualizado com sucesso!');
    console.log(`   Role Novo: ${updated.role}\n`);
    console.log('🎉 Chorst agora é administrador!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

makeAdmin();
