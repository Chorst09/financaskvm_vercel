const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres'
    }
  }
});

async function main() {
  const senhaHash = await bcrypt.hash('Chorst@2025', 10);
  
  const user = await prisma.user.upsert({
    where: { email: 'chorstconsult@gmail.com' },
    update: {
      password: senhaHash,
      role: 'admin'
    },
    create: {
      id: 'chorst_admin_001',
      email: 'chorstconsult@gmail.com',
      name: 'Carlos Horst',
      password: senhaHash,
      role: 'admin'
    }
  });
  
  console.log('✅ Usuário criado:', user.email);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
