import { prisma } from '../src/lib/prisma';

async function verifyAdminRole() {
  try {
    console.log('🔍 Verificando roles de admin...\n');

    // Verificar chorstconsult@gmail.com
    const chorst = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: { id: true, email: true, name: true, role: true, status: true }
    });

    console.log('👤 chorstconsult@gmail.com:');
    if (chorst) {
      console.log(`   ID: ${chorst.id}`);
      console.log(`   Email: ${chorst.email}`);
      console.log(`   Name: ${chorst.name}`);
      console.log(`   Role: ${chorst.role}`);
      console.log(`   Status: ${chorst.status}`);
    } else {
      console.log('   ❌ Usuário não encontrado');
    }

    // Verificar admin@financaskvm.com
    const admin = await prisma.user.findUnique({
      where: { email: 'admin@financaskvm.com' },
      select: { id: true, email: true, name: true, role: true, status: true }
    });

    console.log('\n👤 admin@financaskvm.com:');
    if (admin) {
      console.log(`   ID: ${admin.id}`);
      console.log(`   Email: ${admin.email}`);
      console.log(`   Name: ${admin.name}`);
      console.log(`   Role: ${admin.role}`);
      console.log(`   Status: ${admin.status}`);
    } else {
      console.log('   ❌ Usuário não encontrado');
    }

    // Listar todos os admins
    console.log('\n📋 Todos os usuários com role "admin":');
    const admins = await prisma.user.findMany({
      where: { role: 'admin' },
      select: { id: true, email: true, name: true, role: true, status: true }
    });

    if (admins.length > 0) {
      admins.forEach(admin => {
        console.log(`   - ${admin.email} (${admin.name}) - Status: ${admin.status}`);
      });
    } else {
      console.log('   ❌ Nenhum admin encontrado');
    }

    // Se chorstconsult não é admin, fazer update
    if (chorst && chorst.role !== 'admin') {
      console.log('\n⚠️  chorstconsult@gmail.com não é admin, atualizando...');
      const updated = await prisma.user.update({
        where: { email: 'chorstconsult@gmail.com' },
        data: { role: 'admin', status: 'active' },
        select: { id: true, email: true, role: true, status: true }
      });
      console.log('✅ Atualizado com sucesso:');
      console.log(`   Role: ${updated.role}`);
      console.log(`   Status: ${updated.status}`);
    }

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyAdminRole();
