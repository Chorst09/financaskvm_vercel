import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkUserById() {
  try {
    const userId = 'cmkrbkydab00Ntf3fqra7qcfc';
    
    console.log('🔍 Verificando usuário com ID:', userId);
    console.log('');
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
      }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log('✅ Usuário encontrado:');
    console.log(`   Email: ${user.email}`);
    console.log(`   Nome: ${user.name}`);
    console.log(`   ID: ${user.id}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Status: ${user.status}`);
    console.log('');
    
    // Contar dados
    const [
      bankAccounts,
      creditCards,
      vehicles,
      transactions,
      forecasts
    ] = await Promise.all([
      prisma.bankAccount.count({ where: { userId: user.id } }),
      prisma.creditCard.count({ where: { userId: user.id } }),
      prisma.vehicle.count({ where: { userId: user.id } }),
      prisma.transaction.count({ where: { userId: user.id } }),
      prisma.forecastItem.count({ where: { userId: user.id } })
    ]);
    
    const total = bankAccounts + creditCards + vehicles + transactions + forecasts;
    
    console.log('📊 Dados deste usuário:');
    console.log(`   Contas: ${bankAccounts}`);
    console.log(`   Cartões: ${creditCards}`);
    console.log(`   Veículos: ${vehicles}`);
    console.log(`   Transações: ${transactions}`);
    console.log(`   Previsões: ${forecasts}`);
    console.log(`   TOTAL: ${total}`);
    console.log('');
    
    console.log('🎯 PROBLEMA IDENTIFICADO:');
    console.log(`   Você está logado como: ${user.email}`);
    console.log('   Mas deveria estar logado como: chorstconsult@gmail.com');
    console.log('');
    console.log('🔧 SOLUÇÃO:');
    console.log('   1. Faça LOGOUT do sistema');
    console.log('   2. Faça LOGIN com: chorstconsult@gmail.com');
    console.log('   3. Tente o backup novamente');
    console.log('');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserById();
