const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function listUsers() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log('👥 Usuários no sistema:\n');
    
    if (users.length === 0) {
      console.log('❌ Nenhum usuário encontrado.');
      return;
    }

    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name || 'Sem nome'}`);
      console.log(`   📧 Email: ${user.email}`);
      console.log(`   👤 Role: ${user.role || 'USER'}`);
      console.log(`   📊 Status: ${user.status || 'PENDING'}`);
      console.log(`   📅 Criado: ${user.createdAt.toLocaleString('pt-BR')}`);
      console.log(`   🔄 Atualizado: ${user.updatedAt.toLocaleString('pt-BR')}`);
      console.log('   ' + '─'.repeat(50));
    });

    // Mostrar estatísticas
    const admins = users.filter(u => u.role === 'admin' || u.role === 'ADMIN');
    const activeUsers = users.filter(u => u.status === 'ACTIVE' || u.status === 'active');
    const pendingUsers = users.filter(u => u.status === 'PENDING' || u.status === 'pending');

    console.log('\n📊 Estatísticas:');
    console.log(`   👑 Administradores: ${admins.length}`);
    console.log(`   ✅ Usuários ativos: ${activeUsers.length}`);
    console.log(`   ⏳ Usuários pendentes: ${pendingUsers.length}`);
    console.log(`   📈 Total de usuários: ${users.length}`);

    if (admins.length > 0) {
      console.log('\n👑 Administradores:');
      admins.forEach(admin => {
        console.log(`   • ${admin.name} (${admin.email}) - Status: ${admin.status}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Erro ao listar usuários:', error);
  } finally {
    await prisma.$disconnect();
  }
}

listUsers();