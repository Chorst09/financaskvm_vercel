const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkData() {
  try {
    console.log('🔍 Verificando dados no banco...\n');

    // Verificar usuários
    const users = await prisma.user.count();
    console.log(`👥 Usuários: ${users}`);

    // Verificar veículos
    const vehicles = await prisma.vehicle.count();
    console.log(`🚗 Veículos: ${vehicles}`);

    // Verificar transações
    const transactions = await prisma.transaction.count();
    console.log(`💰 Transações: ${transactions}`);

    // Verificar contas bancárias
    const bankAccounts = await prisma.bankAccount.count();
    console.log(`🏦 Contas Bancárias: ${bankAccounts}`);

    // Verificar cartões de crédito
    const creditCards = await prisma.creditCard.count();
    console.log(`💳 Cartões de Crédito: ${creditCards}`);

    // Verificar categorias
    const categories = await prisma.category.count();
    console.log(`📂 Categorias: ${categories}`);

    // Verificar metas financeiras
    const goals = await prisma.financialGoal.count();
    console.log(`🎯 Metas Financeiras: ${goals}`);

    // Verificar investimentos
    const investments = await prisma.investment.count();
    console.log(`📈 Investimentos: ${investments}`);

    // Verificar viagens
    const travels = await prisma.travel.count();
    console.log(`✈️ Viagens: ${travels}`);

    // Verificar reformas
    const renovations = await prisma.renovation.count();
    console.log(`🔨 Reformas: ${renovations}`);

    // Verificar planos
    const plans = await prisma.licensePlan.count();
    console.log(`📋 Planos: ${plans}`);

    // Verificar licenças
    const licenses = await prisma.license.count();
    console.log(`🔑 Licenças: ${licenses}`);

    console.log('\n📊 Resumo dos dados no banco de dados atual');
    
    // Mostrar alguns veículos se existirem
    if (vehicles > 0) {
      console.log('\n🚗 Veículos encontrados:');
      const vehicleList = await prisma.vehicle.findMany({
        take: 5,
        include: { user: { select: { name: true, email: true } } }
      });
      vehicleList.forEach((vehicle, index) => {
        console.log(`${index + 1}. ${vehicle.name} (${vehicle.brand} ${vehicle.model}) - Usuário: ${vehicle.user.name}`);
      });
    }

    // Verificar qual banco está sendo usado
    console.log('\n🔗 Informações de conexão:');
    console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'Configurada' : 'Não configurada');
    if (process.env.DATABASE_URL) {
      const dbUrl = process.env.DATABASE_URL;
      if (dbUrl.includes('neon')) {
        console.log('✅ Conectado ao banco Neon (produção)');
      } else if (dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1')) {
        console.log('⚠️ Conectado ao banco local');
      } else {
        console.log('❓ Banco desconhecido');
      }
    }
    
  } catch (error) {
    console.error('❌ Erro ao verificar dados:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkData();