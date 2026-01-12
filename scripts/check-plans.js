const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkPlans() {
  try {
    const plans = await prisma.licensePlan.findMany({
      orderBy: { durationDays: 'asc' }
    });

    console.log('📋 Planos no sistema:\n');
    
    if (plans.length === 0) {
      console.log('❌ Nenhum plano encontrado no banco de dados.');
      return;
    }

    plans.forEach((plan, index) => {
      console.log(`${index + 1}. ${plan.displayName}`);
      console.log(`   💰 Preço: R$ ${plan.price.toFixed(2)}`);
      console.log(`   📅 Duração: ${plan.durationDays} dias`);
      console.log(`   🔑 ID: ${plan.id}`);
      console.log(`   📛 Nome: ${plan.name}`);
      console.log(`   ✅ Ativo: ${plan.isActive ? 'Sim' : 'Não'}`);
      console.log(`   🎯 Features: ${plan.features.join(', ')}`);
      console.log('   ' + '─'.repeat(50));
    });

    console.log(`\n📈 Total de planos: ${plans.length}`);
    
  } catch (error) {
    console.error('❌ Erro ao verificar planos:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkPlans();