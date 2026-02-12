const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres'
    }
  }
});

async function verificar() {
  const user = await prisma.user.findUnique({
    where: { email: 'chorstconsult@gmail.com' }
  });
  
  if (!user) {
    console.log('❌ Usuário não encontrado!');
    return;
  }
  
  console.log('✅ Usuário encontrado:');
  console.log('  ID:', user.id);
  console.log('  Email:', user.email);
  console.log('  Nome:', user.name);
  console.log('  Role:', user.role);
  
<<<<<<< HEAD
  // Testar senha
=======
>>>>>>> 7c779cc (fix: corrigir sistema de backup e adicionar backup PostgreSQL)
  const senhaCorreta = await bcrypt.compare('Chorst@2025', user.password);
  console.log('  Senha válida:', senhaCorreta ? '✅ SIM' : '❌ NÃO');
}

verificar()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
