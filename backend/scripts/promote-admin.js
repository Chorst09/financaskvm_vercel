const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function promoteToAdmin(email) {
  try {
    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      console.log(`❌ Usuário com email ${email} não encontrado.`);
      return;
    }

    // Promover para administrador e ativar
    await prisma.user.update({
      where: { email },
      data: { 
        role: 'ADMIN',
        status: 'ACTIVE'
      }
    });

    console.log(`✅ Usuário ${email} promovido para ADMINISTRADOR com sucesso!`);
    console.log(`👑 ${user.name} agora tem acesso administrativo completo.`);
    console.log(`✅ Status alterado para ATIVO.`);
    
  } catch (error) {
    console.error('❌ Erro ao promover usuário:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
const email = process.argv[2];

if (!email) {
  console.log('❌ Uso: node promote-admin.js <email>');
  console.log('📝 Exemplo: node promote-admin.js chorstconsult@gmail.com');
  process.exit(1);
}

promoteToAdmin(email);