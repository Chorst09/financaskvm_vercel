import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Criando usuários de teste...');
  console.log('');

  try {
    const hashedPassword = await bcrypt.hash('Chorst@2025', 10);

    // Admin 1
    const admin1 = await prisma.user.upsert({
      where: { email: 'chorstconsult@gmail.com' },
      update: {
        password: hashedPassword,
        role: 'admin',
        status: 'active',
      },
      create: {
        email: 'chorstconsult@gmail.com',
        name: 'Chorst Admin',
        password: hashedPassword,
        role: 'admin',
        status: 'active',
      },
    });
    console.log(`✅ Admin 1: ${admin1.email}`);

    // Admin 2
    const admin2 = await prisma.user.upsert({
      where: { email: 'admin@financaskvm.com' },
      update: {
        password: hashedPassword,
        role: 'admin',
        status: 'active',
      },
      create: {
        email: 'admin@financaskvm.com',
        name: 'Administrador KVM',
        password: hashedPassword,
        role: 'admin',
        status: 'active',
      },
    });
    console.log(`✅ Admin 2: ${admin2.email}`);

    // Test user
    const testUser = await prisma.user.upsert({
      where: { email: 'teste@financaskvm.com' },
      update: {
        password: hashedPassword,
        role: 'user',
        status: 'active',
      },
      create: {
        email: 'teste@financaskvm.com',
        name: 'Usuário Teste',
        password: hashedPassword,
        role: 'user',
        status: 'active',
      },
    });
    console.log(`✅ Test user: ${testUser.email}`);

    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ SEED COMPLETO!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');
    console.log('📝 CREDENCIAIS:');
    console.log('');
    console.log('   Email: chorstconsult@gmail.com');
    console.log('   Senha: Chorst@2025');
    console.log('');
    console.log('🌐 URL:');
    console.log('   http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin');
    console.log('');

  } catch (error) {
    console.error('❌ Erro:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
