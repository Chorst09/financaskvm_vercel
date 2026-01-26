import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkSessionUser() {
  try {
    console.log('🔍 Verificando sessões ativas...\n');
    
    // Buscar todas as sessões ativas
    const sessions = await prisma.session.findMany({
      where: {
        expires: {
          gt: new Date() // Sessões que ainda não expiraram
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
    
    if (sessions.length === 0) {
      console.log('❌ Nenhuma sessão ativa encontrada');
      console.log('');
      console.log('💡 Solução:');
      console.log('   1. Abra o navegador');
      console.log('   2. Acesse: http://localhost:3000');
      console.log('   3. Faça login com: chorstconsult@gmail.com');
      console.log('   4. Aguarde o dashboard carregar');
      console.log('   5. Execute este script novamente');
      return;
    }
    
    console.log(`✅ ${sessions.length} sessão(ões) ativa(s) encontrada(s)\n`);
    
    for (const session of sessions) {
      console.log('🔐 Sessão ativa encontrada:');
      console.log(`   👤 Usuário: ${session.user.email}`);
      console.log(`   📛 Nome: ${session.user.name}`);
      console.log(`   🆔 User ID: ${session.user.id}`);
      console.log(`   ⏰ Expira em: ${session.expires.toLocaleString('pt-BR')}`);
      
      // Contar dados do usuário
      const [
        bankAccounts,
        creditCards,
        vehicles,
        transactions,
        forecasts,
        vehicleExpenses,
        categories,
        financialGoals
      ] = await Promise.all([
        prisma.bankAccount.count({ where: { userId: session.user.id } }),
        prisma.creditCard.count({ where: { userId: session.user.id } }),
        prisma.vehicle.count({ where: { userId: session.user.id } }),
        prisma.transaction.count({ where: { userId: session.user.id } }),
        prisma.forecastItem.count({ where: { userId: session.user.id } }),
        prisma.vehicleExpense.count({ where: { userId: session.user.id } }),
        prisma.category.count({ where: { userId: session.user.id } }),
        prisma.financialGoal.count({ where: { userId: session.user.id } })
      ]);
      
      const total = bankAccounts + creditCards + vehicles + transactions + forecasts + vehicleExpenses + categories + financialGoals;
      
      console.log(`   📊 Total de dados: ${total} itens`);
      console.log(`      - Contas: ${bankAccounts}`);
      console.log(`      - Cartões: ${creditCards}`);
      console.log(`      - Veículos: ${vehicles}`);
      console.log(`      - Transações: ${transactions}`);
      console.log(`      - Previsões: ${forecasts}`);
      console.log(`      - Despesas de Veículos: ${vehicleExpenses}`);
      console.log(`      - Categorias: ${categories}`);
      console.log(`      - Metas Financeiras: ${financialGoals}`);
      console.log('');
      
      if (total === 0) {
        console.log('⚠️  ATENÇÃO: Este usuário não tem dados cadastrados!');
        console.log('   Para testar o backup, use: chorstconsult@gmail.com');
        console.log('');
      } else {
        console.log('✅ Este usuário tem dados para backup!');
        console.log('');
      }
    }
    
    // Mostrar usuários com dados
    console.log('📋 Resumo de todos os usuários:\n');
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true
      }
    });
    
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
      const hasSession = sessions.some(s => s.user.id === user.id);
      
      console.log(`${hasSession ? '🟢' : '⚪'} ${user.email}`);
      console.log(`   Total: ${total} itens`);
      console.log(`   Status: ${hasSession ? 'LOGADO' : 'Não logado'}`);
      console.log('');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkSessionUser();
