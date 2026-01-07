import { PrismaClient } from '@prisma/client';

// Usar a URL de produção diretamente
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: "postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
    }
  }
});

async function checkProductionSchema() {
  console.log('🔍 Verificando schema do banco de produção...');

  try {
    // Verificar se as tabelas principais existem
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `;

    console.log('📋 Tabelas encontradas no schema public:', tables);

    // Verificar schema auth
    const authTables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'auth' 
      ORDER BY table_name
    `;

    console.log('🔐 Tabelas encontradas no schema auth:', authTables);

    // Testar conexão com cada tabela principal
    const userCount = await prisma.user.count();
    console.log('👥 Total de usuários:', userCount);

    const cardCount = await prisma.creditCard.count();
    console.log('💳 Total de cartões:', cardCount);

    const accountCount = await prisma.bankAccount.count();
    console.log('🏦 Total de contas bancárias:', accountCount);

    // Verificar usuários específicos
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        licenseStatus: true,
        role: true
      },
      take: 10
    });

    console.log('👤 Usuários encontrados:');
    users.forEach(user => {
      console.log(`  - ${user.email} (${user.name}) - Status: ${user.status}, Role: ${user.role}`);
    });

    console.log('✅ Schema verificado com sucesso!');

  } catch (error) {
    console.error('❌ Erro ao verificar schema:', error);
    throw error;
  }
}

checkProductionSchema()
  .catch((e) => {
    console.error('❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });