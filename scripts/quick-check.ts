import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function quickCheck() {
  console.log('🔍 VERIFICAÇÃO RÁPIDA DO SISTEMA\n');
  console.log('='.repeat(50));
  
  try {
    // 1. Verificar conexão com banco
    console.log('\n1️⃣ Testando conexão com banco de dados...');
    await prisma.$connect();
    console.log('   ✅ Conectado ao banco de dados');
    
    // 2. Verificar usuários
    console.log('\n2️⃣ Verificando usuários...');
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
      }
    });
    console.log(`   ✅ ${users.length} usuários encontrados`);
    
    // 3. Verificar dados do usuário principal
    console.log('\n3️⃣ Verificando dados do usuário principal...');
    const mainUser = users.find(u => u.email === 'chorstconsult@gmail.com');
    
    if (!mainUser) {
      console.log('   ❌ Usuário chorstconsult@gmail.com não encontrado!');
      console.log('   📧 Usuários disponíveis:');
      users.forEach(u => console.log(`      - ${u.email}`));
    } else {
      console.log(`   ✅ Usuário encontrado: ${mainUser.email}`);
      console.log(`   📝 ID: ${mainUser.id}`);
      
      // Contar dados
      const [
        bankAccounts,
        creditCards,
        vehicles,
        transactions,
        forecasts
      ] = await Promise.all([
        prisma.bankAccount.count({ where: { userId: mainUser.id } }),
        prisma.creditCard.count({ where: { userId: mainUser.id } }),
        prisma.vehicle.count({ where: { userId: mainUser.id } }),
        prisma.transaction.count({ where: { userId: mainUser.id } }),
        prisma.forecastItem.count({ where: { userId: mainUser.id } })
      ]);
      
      const total = bankAccounts + creditCards + vehicles + transactions + forecasts;
      
      console.log(`   📊 Dados disponíveis:`);
      console.log(`      Contas: ${bankAccounts}`);
      console.log(`      Cartões: ${creditCards}`);
      console.log(`      Veículos: ${vehicles}`);
      console.log(`      Transações: ${transactions}`);
      console.log(`      Previsões: ${forecasts}`);
      console.log(`      ─────────────────`);
      console.log(`      TOTAL: ${total} itens`);
    }
    
    // 4. Verificar sessões ativas
    console.log('\n4️⃣ Verificando sessões ativas...');
    const sessions = await prisma.session.findMany({
      where: {
        expires: {
          gte: new Date()
        }
      },
      include: {
        user: {
          select: {
            email: true
          }
        }
      }
    });
    
    if (sessions.length === 0) {
      console.log('   ⚠️  NENHUMA SESSÃO ATIVA!');
      console.log('   📝 Isso significa que ninguém está logado.');
      console.log('   💡 Faça login em: http://localhost:3003');
    } else {
      console.log(`   ✅ ${sessions.length} sessão(ões) ativa(s)`);
      sessions.forEach(s => {
        console.log(`      - ${s.user.email} (expira: ${s.expires.toLocaleString('pt-BR')})`);
      });
    }
    
    // 5. Resumo
    console.log('\n' + '='.repeat(50));
    console.log('📋 RESUMO\n');
    
    if (sessions.length === 0) {
      console.log('❌ PROBLEMA: Nenhuma sessão ativa');
      console.log('');
      console.log('🔧 SOLUÇÃO:');
      console.log('   1. Abra: http://localhost:3003');
      console.log('   2. Faça login com: chorstconsult@gmail.com');
      console.log('   3. Aguarde o dashboard carregar');
      console.log('   4. Execute este script novamente');
    } else {
      const loggedUser = sessions[0].user.email;
      if (loggedUser === 'chorstconsult@gmail.com') {
        console.log('✅ TUDO CERTO!');
        console.log('');
        console.log('   - Usuário correto logado');
        console.log('   - Dados disponíveis no banco');
        console.log('   - Backup deve funcionar');
        console.log('');
        console.log('🎯 PRÓXIMO PASSO:');
        console.log('   Abra: http://localhost:3003/test-database-backup.html');
        console.log('   Clique em "Testar Exportação de Backup"');
      } else {
        console.log('⚠️  ATENÇÃO: Usuário errado logado');
        console.log('');
        console.log(`   Logado: ${loggedUser}`);
        console.log('   Esperado: chorstconsult@gmail.com');
        console.log('');
        console.log('🔧 SOLUÇÃO:');
        console.log('   1. Faça logout');
        console.log('   2. Faça login com: chorstconsult@gmail.com');
        console.log('   3. Execute este script novamente');
      }
    }
    
    console.log('');
    
  } catch (error) {
    console.error('\n❌ ERRO:', error);
    console.error('\n💡 Verifique se:');
    console.error('   - O servidor está rodando (npm run dev)');
    console.error('   - O banco de dados está acessível');
    console.error('   - As variáveis de ambiente estão corretas (.env.local)');
  } finally {
    await prisma.$disconnect();
  }
}

quickCheck();
