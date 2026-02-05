const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAdmin() {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true }
    });
    
    console.log('=== USUÁRIOS NO BANCO ===');
    users.forEach(user => {
      console.log(`ID: ${user.id}, Email: ${user.email}, Nome: ${user.name}, Role: ${user.role}`);
    });
    
    const adminUsers = users.filter(u => u.role === 'admin');
    console.log(`\n=== ADMINS ENCONTRADOS: ${adminUsers.length} ===`);
    
    if (adminUsers.length === 0) {
      console.log('\n⚠️ NENHUM ADMIN ENCONTRADO!');
      console.log('Vou promover o primeiro usuário para admin...');
      
      if (users.length > 0) {
        const firstUser = users[0];
        await prisma.user.update({
          where: { id: firstUser.id },
          data: { role: 'admin' }
        });
        console.log(`✅ Usuário ${firstUser.email} promovido para admin!`);
      }
    }
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('Erro:', error);
    await prisma.$disconnect();
  }
}

checkAdmin();