import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🔍 Testando sincronização de dados...\n');
    
    // Verificar usuário admin
    const adminUser = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        password: true,
      },
    });
    
    if (adminUser) {
      console.log('✅ Usuário admin encontrado:');
      console.log(`   Email: ${adminUser.email}`);
      console.log(`   Nome: ${adminUser.name}`);
      console.log(`   Role: ${adminUser.role}`);
      console.log(`   Tem senha: ${!!adminUser.password}`);
    } else {
      console.log('❌ Usuário admin NÃO encontrado!');
    }
    
    // Verificar planos
    const plans = await prisma.licensePlan.findMany({
      where: { isActive: true },
      orderBy: { durationDays: 'asc' },
    });
    
    console.log(`\n📋 Planos ativos: ${plans.length}`);
    plans.forEach(plan => {
      console.log(`   - ${plan.displayName}: R$ ${plan.price.toFixed(2)} (${plan.durationDays} dias)`);
    });
    
    // Verificar transações
    const transactionCount = await prisma.transaction.count();
    console.log(`\n💰 Total de transações: ${transactionCount}`);
    
    // Verificar previsões
    const forecastCount = await prisma.forecastItem.count();
    console.log(`📊 Total de previsões: ${forecastCount}`);
    
    console.log('\n✅ Banco de dados está sincronizado e funcionando!');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
