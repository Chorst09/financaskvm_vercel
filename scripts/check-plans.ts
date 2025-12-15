import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkPlans() {
  try {
    console.log('📊 Verificando planos atuais...');
    
    const plans = await prisma.licensePlan.findMany({
      orderBy: { durationDays: 'asc' }
    });
    
    console.log('\n📋 Planos encontrados:');
    plans.forEach((plan, index) => {
      console.log(`\n${index + 1}. ${plan.displayName}`);
      console.log(`   - ID: ${plan.id}`);
      console.log(`   - Nome: ${plan.name}`);
      console.log(`   - Duração: ${plan.durationDays} dias`);
      console.log(`   - Preço: R$ ${plan.price.toFixed(2)}`);
      console.log(`   - Ativo: ${plan.isActive ? 'Sim' : 'Não'}`);
      console.log(`   - Recursos: ${plan.features.length} itens`);
    });
    
    console.log(`\n✅ Total: ${plans.length} planos`);
    
  } catch (error) {
    console.error('❌ Erro ao verificar planos:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkPlans();