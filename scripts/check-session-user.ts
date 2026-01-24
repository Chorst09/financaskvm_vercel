import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkSessionUser() {
  try {
    console.log('🔍 Verificando sessões ativas...\n');
    
    // Buscar todas as sessões ativas
    const sessions = await prisma.session.findMany({
      where: {
        expires: {
          gte: new Date()
        }
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      },
      orderBy: {
        expires: 'desc'
      }
    });
    
    console.log(`📊 Total de sessões ativas: ${sessions.length}\n`);
    
    if (sessions.length === 0) {
      console.log('⚠️  Nenhuma sessão ativa encontrada!');
      console.log('   Faça login no sistema para criar uma sessão.\n');
      return;
    }
    
    for (const session of sessions) {
      console.log(`🔐 Sessão: ${session.id}`);
      console.log(`   Token: ${session.sessionToken.substring(0, 20)}...`);
      console.log(`   Expira: ${session.expires.toISOString()}`);
      console.log(`   👤 Usuário:`);
      console.log(`      ID: ${session.user.id}`);
      console.log(`      Email: ${session.user.email}`);
      console.log(`      Nome: ${session.user.name}`);
      
      // Contar dados do usuário
      const [
        bankAccounts,
        creditCards,
        vehicles,
        transactions,
        forecasts
      ] = await Promise.all([
        prisma.bankAccount.count({ where: { userId: session.user.id } }),
        prisma.creditCard.count({ where: { userId: session.user.id } }),
        prisma.vehicle.count({ where: { userId: session.user.id } }),
        prisma.transaction.count({ where: { userId: session.user.id } }),
        prisma.forecastItem.count({ where: { userId: session.user.id } })
      ]);
      
      const total = bankAccounts + creditCards + vehicles + transactions + forecasts;
      
      console.log(`   📊 Dados disponíveis para backup:`);
      console.log(`      Contas: ${bankAccounts}`);
      console.log(`      Cartões: ${creditCards}`);
      console.log(`      Veículos: ${vehicles}`);
      console.log(`      Transações: ${transactions}`);
      console.log(`      Previsões: ${forecasts}`);
      console.log(`      TOTAL: ${total}`);
      console.log('');
    }
    
    // Verificar qual usuário tem mais dados
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true
      }
    });
    
    console.log('\n📊 Resumo de todos os usuários:\n');
    
    for (const user of users) {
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
      
      const hasSession = sessions.some(s => s.userId === user.id);
      
      console.log(`${hasSession ? '🟢' : '⚪'} ${user.email}`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Total de dados: ${total}`);
      console.log(`   Sessão ativa: ${hasSession ? 'SIM' : 'NÃO'}`);
      console.log('');
    }
    
    console.log('\n💡 DICA:');
    console.log('   Se o backup está vazio, verifique se você está logado com o usuário correto!');
    console.log('   O usuário com mais dados é: chorstconsult@gmail.com (346 itens)\n');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkSessionUser();
