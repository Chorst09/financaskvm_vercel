const { PrismaClient } = require('@prisma/client');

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
  
  console.log('Usuário encontrado:', user);
}

verificar()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
