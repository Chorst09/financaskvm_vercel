import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkAdminRole() {
  try {
    console.log('🔍 Verificando usuários administradores...\n');

    // Buscar todos os usuários
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        licenseStatus: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log(`📊 Total de usuários: ${users.length}\n`);

    // Separar admins e usuários comuns
    const admins = users.filter(u => u.role === 'admin');
    const regularUsers = users.filter(u => u.role !== 'admin');

    console.log('👑 ADMINISTRADORES:');
    console.log('='.repeat(80));
    if (admins.length === 0) {
      console.log('❌ Nenhum administrador encontrado!\n');
    } else {
      admins.forEach(user => {
        console.log(`✅ ${user.name || 'Sem nome'}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   ID: ${user.id}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Status: ${user.status}`);
        console.log(`   Licença: ${user.licenseStatus}`);
        console.log('');
      });
    }

    console.log('\n👤 USUÁRIOS COMUNS:');
    console.log('='.repeat(80));
    if (regularUsers.length === 0) {
      console.log('Nenhum usuário comum encontrado.\n');
    } else {
      regularUsers.forEach(user => {
        console.log(`• ${user.name || 'Sem nome'}`);
        console.log(`  Email: ${user.email}`);
        console.log(`  ID: ${user.id}`);
        console.log(`  Role: ${user.role}`);
        console.log(`  Status: ${user.status}`);
        console.log('');
      });
    }

    console.log('\n📋 RESUMO:');
    console.log('='.repeat(80));
    console.log(`Total de usuários: ${users.length}`);
    console.log(`Administradores: ${admins.length}`);
    console.log(`Usuários comuns: ${regularUsers.length}`);

  } catch (error) {
    console.error('❌ Erro ao verificar roles:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAdminRole();
