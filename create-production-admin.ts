import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prodDatabaseUrl = "postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: prodDatabaseUrl
    }
  }
});

async function createProductionAdmin() {
  try {
    console.log('🔧 Criando usuário admin de produção...');
    
    const hashedPassword = await bcrypt.hash('Chorst@2025', 10);
    
    const adminUser = await prisma.user.upsert({
      where: { email: 'chorstconsult@gmail.com' },
      update: {
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        licenseStatus: 'active'
      },
      create: {
        email: 'chorstconsult@gmail.com',
        name: 'Carlos Horst',
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        licenseStatus: 'active'
      }
    });
    
    console.log('✅ Usuário admin criado/atualizado:', adminUser.email);
    console.log('📧 Email: chorstconsult@gmail.com');
    console.log('🔑 Senha: Chorst@2025');
    console.log('👑 Role:', adminUser.role);
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createProductionAdmin();