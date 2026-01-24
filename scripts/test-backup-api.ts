import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testBackupAPI() {
  try {
    console.log('🧪 Testando dados disponíveis para backup...\n');
    
    // Buscar todos os usuários
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
      }
    });
    
    console.log(`👥 Usuários encontrados: ${users.length}`);
    users.forEach(u => console.log(`   - ${u.name} (${u.email})`));
    
    if (users.length === 0) {
      console.log('\n❌ Nenhum usuário encontrado!');
      return;
    }
    
    // Pegar o primeiro usuário para teste
    const userId = users[0].id;
    console.log(`\n🔍 Testando com usuário: ${users[0].email}\n`);
    
    // Buscar dados de cada tabela
    const [
      bankAccounts,
      creditCards,
      vehicles,
      forecasts,
      transactions,
      vehicleExpenses,
      categories,
      investments,
      financialGoals,
      scheduledMaintenances,
      renovations,
      renovationExpenses,
      suppliers,
      materials,
      simulatedRoutes,
      travels
    ] = await Promise.all([
      prisma.bankAccount.findMany({ where: { userId } }),
      prisma.creditCard.findMany({ where: { userId } }),
      prisma.vehicle.findMany({ where: { userId } }),
      prisma.forecastItem.findMany({ where: { userId } }),
      prisma.transaction.findMany({ where: { userId } }),
      prisma.vehicleExpense.findMany({ where: { userId } }),
      prisma.category.findMany({ where: { userId } }),
      prisma.investment.findMany({ where: { userId } }),
      prisma.financialGoal.findMany({ where: { userId } }),
      prisma.scheduledMaintenance.findMany({ where: { userId } }),
      prisma.renovation.findMany({ where: { userId } }),
      prisma.renovationExpense.findMany({ where: { userId } }),
      prisma.supplier.findMany({ where: { userId } }),
      prisma.material.findMany({ where: { userId } }),
      prisma.simulatedRoute.findMany({ where: { userId } }),
      prisma.travel.findMany({ where: { userId } })
    ]);
    
    console.log('📊 Estatísticas por tabela:');
    console.log(`   Contas bancárias: ${bankAccounts.length}`);
    console.log(`   Cartões de crédito: ${creditCards.length}`);
    console.log(`   Veículos: ${vehicles.length}`);
    console.log(`   Previsões: ${forecasts.length}`);
    console.log(`   Transações: ${transactions.length}`);
    console.log(`   Despesas de veículos: ${vehicleExpenses.length}`);
    console.log(`   Categorias: ${categories.length}`);
    console.log(`   Investimentos: ${investments.length}`);
    console.log(`   Metas financeiras: ${financialGoals.length}`);
    console.log(`   Manutenções: ${scheduledMaintenances.length}`);
    console.log(`   Reformas: ${renovations.length}`);
    console.log(`   Despesas de reformas: ${renovationExpenses.length}`);
    console.log(`   Fornecedores: ${suppliers.length}`);
    console.log(`   Materiais: ${materials.length}`);
    console.log(`   Rotas simuladas: ${simulatedRoutes.length}`);
    console.log(`   Viagens: ${travels.length}`);
    
    const total = bankAccounts.length + creditCards.length + vehicles.length + 
                  forecasts.length + transactions.length + vehicleExpenses.length +
                  categories.length + investments.length + financialGoals.length +
                  scheduledMaintenances.length + renovations.length + renovationExpenses.length +
                  suppliers.length + materials.length + simulatedRoutes.length + travels.length;
    
    console.log(`\n📦 Total de itens: ${total}`);
    
    if (total === 0) {
      console.log('\n⚠️  Nenhum dado encontrado para este usuário!');
      console.log('   Cadastre alguns dados primeiro.');
    } else {
      console.log('\n✅ Dados disponíveis para backup!');
      
      // Mostrar exemplos
      if (bankAccounts.length > 0) {
        console.log('\n💰 Exemplo de conta bancária:');
        console.log(JSON.stringify(bankAccounts[0], null, 2));
      }
      
      if (transactions.length > 0) {
        console.log('\n💸 Exemplo de transação:');
        console.log(JSON.stringify(transactions[0], null, 2));
      }
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testBackupAPI();
