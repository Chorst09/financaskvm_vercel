import { prisma } from '../src/lib/prisma';

async function makeUserAdmin(email: string) {
  try {
    console.log(`\n🔐 Atualizando ${email} para Admin...\n`);
    
    const user = await prisma.user.findUnique({
      where: { email }
    });
    
    if (!user) {
      console.log(`❌ Usuário com email ${email} não encontrado`);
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
    console.log(`🎉 ${updated.name} agora é administrador!`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

const email = process.argv[2];
if (!email) {
  console.log('❌ Email não fornecido');
  console.log('Uso: npx tsx scripts/make-user-admin.ts <email>');
  process.exit(1);
}

makeUserAdmin(email);
