import { prisma } from '../src/lib/prisma';

async function refreshSession(email: string) {
  try {
    console.log(`\n🔄 Atualizando sessão para ${email}...\n`);
    
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true, role: true, status: true }
    });
    
    if (!user) {
      console.log(`❌ Usuário com email ${email} não encontrado`);
      process.exit(1);
    }
    
    console.log('📧 Usuário encontrado:');
    console.log(`   Email: ${user.email}`);
    console.log(`   Nome: ${user.name}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Status: ${user.status}\n`);
    
    // Limpar sessões antigas
    await prisma.session.deleteMany({
      where: { user: { email } }
    });
    
    console.log('✅ Sessões antigas removidas');
    console.log('🔄 Faça logout e login novamente para atualizar a sessão\n');
    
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
  console.log('Uso: npx tsx scripts/refresh-session.ts <email>');
  process.exit(1);
}

refreshSession(email);
