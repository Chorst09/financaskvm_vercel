import { PrismaClient } from '@prisma/client';

// Usar a URL de produção diretamente
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: "postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
    }
  }
});

async function activateProductionUser(email: string) {
  try {
    console.log(`🔍 Procurando usuário em produção: ${email}`);
    
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        licenseStatus: true,
        role: true
      }
    });

    if (!user) {
      console.log('❌ Usuário não encontrado em produção');
      return;
    }

    console.log('👤 Usuário encontrado em produção:', user);

    // Ativar usuário
    const updatedUser = await prisma.user.update({
      where: { email },
      data: {
        status: 'active',
        licenseStatus: 'active'
      }
    });

    console.log('✅ Usuário ativado em produção com sucesso!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Email: ${updatedUser.email}`);
    console.log(`Nome: ${updatedUser.name}`);
    console.log(`Status: ${updatedUser.status}`);
    console.log(`Licença: ${updatedUser.licenseStatus}`);
    console.log(`Role: ${updatedUser.role}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('💡 Usuário pode fazer login em produção agora!');

  } catch (error) {
    console.error('❌ Erro ao ativar usuário em produção:', error);
  } finally {
    await prisma.$disconnect();
  }
}

const email = process.argv[2];
if (!email) {
  console.log('❌ Por favor, forneça o email do usuário');
  console.log('Uso: npm run activate-production-user <email>');
  process.exit(1);
}

activateProductionUser(email);