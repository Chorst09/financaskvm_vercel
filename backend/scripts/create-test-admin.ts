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

async function createTestAdmin() {
  console.log('🔐 Criando novo usuário administrador para testes...');

  const hashedPassword = await bcrypt.hash('teste123', 10);

  try {
    // Criar um novo usuário administrador com email único
    const testEmail = 'teste@financas.com';
    
    // Verificar se já existe
    const existingUser = await prisma.user.findUnique({
      where: { email: testEmail }
    });

    if (existingUser) {
      console.log('👤 Usuário já existe, atualizando...');
      
      const updatedUser = await prisma.user.update({
        where: { email: testEmail },
        data: {
          password: hashedPassword,
          status: 'active',
          licenseStatus: 'active',
          role: 'admin',
          name: 'Administrador Teste'
        }
      });
      
      console.log('✅ Usuário atualizado:', updatedUser.email);
    } else {
      console.log('👤 Criando novo usuário...');
      
      const newUser = await prisma.user.create({
        data: {
          email: testEmail,
          name: 'Administrador Teste',
          password: hashedPassword,
          role: 'admin',
          status: 'active',
          licenseStatus: 'active',
          imageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=teste',
        }
      });
      
      console.log('✅ Novo usuário criado:', newUser.email);
    }

    // Criar também um usuário com email simples
    const simpleEmail = 'admin@teste.com';
    
    const simpleUser = await prisma.user.upsert({
      where: { email: simpleEmail },
      update: {
        password: hashedPassword,
        status: 'active',
        licenseStatus: 'active',
        role: 'admin',
        name: 'Admin Teste'
      },
      create: {
        email: simpleEmail,
        name: 'Admin Teste',
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        licenseStatus: 'active',
        imageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=adminteste',
      }
    });

    console.log('✅ Usuário simples configurado:', simpleUser.email);

    // Verificar se os usuários foram criados corretamente
    const verification = await prisma.user.findMany({
      where: {
        email: {
          in: [testEmail, simpleEmail]
        }
      },
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        licenseStatus: true,
        role: true,
        password: true
      }
    });

    console.log('🔍 Verificação dos usuários criados:');
    verification.forEach(user => {
      console.log(`  - ${user.email}: Status=${user.status}, Role=${user.role}, HasPassword=${!!user.password}`);
    });

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔑 CREDENCIAIS PARA TESTE EM PRODUÇÃO:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Opção 1:');
    console.log('Email: teste@financas.com');
    console.log('Senha: teste123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Opção 2:');
    console.log('Email: admin@teste.com');
    console.log('Senha: teste123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  } catch (error) {
    console.error('❌ Erro ao criar usuário de teste:', error);
    throw error;
  }
}

createTestAdmin()
  .catch((e) => {
    console.error('❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });