import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkJaimeStatus() {
  try {
    console.log('🔍 Verificando status do usuário Jaime...\n');
    
    const jaime = await prisma.user.findUnique({
      where: { email: 'jaime.grauso@outlook.com' },
      include: {
        bankAccounts: true,
        creditCards: true,
        vehicles: true,
        transactions: true,
        forecastItems: true,
        categories: true,
        investments: true,
        financialGoals: true,
        vehicleExpenses: true,
      }
    });
    
    if (!jaime) {
      console.log('❌ Usuário Jaime não encontrado no banco de dados');
      return;
    }
    
    console.log('✅ Usuário encontrado:');
    console.log('   Nome:', jaime.name);
    console.log('   Email:', jaime.email);
    console.log('   ID:', jaime.id);
    console.log('   Status:', jaime.status);
    console.log('   Licença:', jaime.licenseStatus);
    console.log('   Criado em:', jaime.createdAt);
    console.log('\n📊 Dados associados:');
    console.log('   Contas bancárias:', jaime.bankAccounts.length);
    console.log('   Cartões de crédito:', jaime.creditCards.length);
    console.log('   Veículos:', jaime.vehicles.length);
    console.log('   Categorias:', jaime.categories.length);
    console.log('   Transações:', jaime.transactions.length);
    console.log('   Previsões:', jaime.forecastItems.length);
    console.log('   Investimentos:', jaime.investments.length);
    console.log('   Metas financeiras:', jaime.financialGoals.length);
    console.log('   Despesas de veículos:', jaime.vehicleExpenses.length);
    
    if (jaime.bankAccounts.length > 0) {
      console.log('\n💰 Contas bancárias:');
      jaime.bankAccounts.forEach(acc => {
        console.log(`   - ${acc.name}: R$ ${acc.balance.toFixed(2)}`);
      });
    }
    
    if (jaime.creditCards.length > 0) {
      console.log('\n💳 Cartões de crédito:');
      jaime.creditCards.forEach(card => {
        console.log(`   - ${card.name}: Limite R$ ${card.limit.toFixed(2)}`);
      });
    }
    
    if (jaime.vehicles.length > 0) {
      console.log('\n🚗 Veículos:');
      jaime.vehicles.forEach(vehicle => {
        console.log(`   - ${vehicle.name} (${vehicle.brand} ${vehicle.model})`);
      });
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkJaimeStatus();
