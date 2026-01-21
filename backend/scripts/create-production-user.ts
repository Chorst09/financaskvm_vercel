import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Usar a URL de produção diretamente
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: "postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
    }
  }
});

async function createProductionUser() {
  console.log('🔐 Criando usuário de produção...');

  const hashedPassword = await bcrypt.hash('admin123', 10);

  try {
    // Primeiro, verificar se o usuário já existe
    const existingUser = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        licenseStatus: true,
        role: true
      }
    });

    if (existingUser) {
      console.log('👤 Usuário já existe:', existingUser);
      
      // Atualizar para garantir que está ativo
      const updatedUser = await prisma.user.update({
        where: { email: 'chorstconsult@gmail.com' },
        data: {
          password: hashedPassword,
          status: 'active',
          licenseStatus: 'active',
          role: 'admin'
        }
      });
      
      console.log('✅ Usuário atualizado com sucesso!');
    } else {
      // Criar novo usuário
      const newUser = await prisma.user.create({
        data: {
          email: 'chorstconsult@gmail.com',
          name: 'Carlos Horst',
          password: hashedPassword,
          role: 'admin',
          status: 'active',
          licenseStatus: 'active',
          imageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=carlos',
        }
      });
      
      console.log('✅ Usuário criado com sucesso!');
      console.log('👤 Novo usuário:', {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        status: newUser.status,
        licenseStatus: newUser.licenseStatus
      });
    }

    // Criar usuário admin@financas.com também
    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@financas.com' },
      update: {
        password: hashedPassword,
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

    console.log('✅ Usuário admin também configurado:', adminUser.email);

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔑 CREDENCIAIS DE LOGIN PARA PRODUÇÃO:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email: chorstconsult@gmail.com');
    console.log('Senha: admin123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email: admin@financas.com');
    console.log('Senha: admin123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  } catch (error) {
    console.error('❌ Erro ao criar usuário de produção:', error);
    throw error;
  }
}

createProductionUser()
  .catch((e) => {
    console.error('❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });