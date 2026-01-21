import { prisma } from '../src/lib/prisma';

async function checkAdminStatus() {
  try {
    const admin = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        licenseStatus: true,
        password: true,
        createdAt: true,
      }
    });

    if (!admin) {
      console.log('❌ Usuário admin não encontrado!');
      return;
    }

    console.log('👤 Status do usuário admin:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email:', admin.email);
    console.log('👤 Nome:', admin.name);
    console.log('🆔 ID:', admin.id);
    console.log('👑 Role:', admin.role);
    console.log('📊 Status:', admin.status);
    console.log('🎫 Licença:', admin.licenseStatus);
    console.log('🔑 Tem senha:', admin.password ? 'Sim' : 'Não');
    console.log('📅 Criado em:', admin.createdAt);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Verificar se precisa corrigir algum problema
    if (admin.status !== 'active') {
      console.log('⚠️  Status não é "active", corrigindo...');
      await prisma.user.update({
        where: { email: 'chorstconsult@gmail.com' },
        data: { status: 'active' }
      });
      console.log('✅ Status corrigido para "active"');
    }

    if (admin.role !== 'admin') {
      console.log('⚠️  Role não é "admin", corrigindo...');
      await prisma.user.update({
        where: { email: 'chorstconsult@gmail.com' },
        data: { role: 'admin' }
      });
      console.log('✅ Role corrigido para "admin"');
    }

    if (admin.licenseStatus !== 'active') {
      console.log('⚠️  Licença não é "active", corrigindo...');
      await prisma.user.update({
        where: { email: 'chorstconsult@gmail.com' },
        data: { licenseStatus: 'active' }
      });
      console.log('✅ Licença corrigida para "active"');
    }

  } catch (error) {
    console.error('❌ Erro ao verificar status do admin:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAdminStatus();