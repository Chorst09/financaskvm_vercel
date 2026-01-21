import { PrismaClient } from '@prisma/client';

const prodDatabaseUrl = "postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: prodDatabaseUrl
    }
  }
});

async function checkProductionDB() {
  try {
    console.log('🔍 Verificando banco de produção...');
    
    // Verificar se as tabelas existem
    const users = await prisma.user.count();
    console.log(`👥 Usuários: ${users}`);
    
    const forecasts = await prisma.forecastItem.count();
    console.log(`📊 Previsões: ${forecasts}`);
    
    const transactions = await prisma.transaction.count();
    console.log(`💰 Transações: ${transactions}`);
    
    // Verificar se o usuário chorstconsult@gmail.com existe
    const adminUser = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (adminUser) {
      console.log('✅ Usuário admin encontrado:', adminUser.email);
    } else {
      console.log('⚠️ Usuário admin não encontrado');
    }
    
    console.log('✅ Banco de produção está acessível');
    
  } catch (error) {
    console.error('❌ Erro ao acessar banco de produção:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkProductionDB();