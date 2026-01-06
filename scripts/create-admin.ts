import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createAdmin() {
  console.log('🔐 Criando usuário administrador...');

  const hashedPassword = await bcrypt.hash('admin123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@financas.com' },
    update: {
      role: 'admin',
      status: 'active',
      licenseStatus: 'active',
    },
    create: {
      email: 'admin@financas.com',
      name: 'Administrador',
      password: hashedPassword,
      role: 'admin',
      status: 'active',
      licenseStatus: 'active',
      imageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    },
  });

  console.log('✅ Usuário administrador criado:', {
    email: admin.email,
    name: admin.name,
    role: admin.role,
  });

  console.log('🔑 Credenciais de login:');
  console.log('Email: admin@financas.com');
  console.log('Senha: admin123');
}

createAdmin()
  .catch((e) => {
    console.error('❌ Erro ao criar administrador:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });