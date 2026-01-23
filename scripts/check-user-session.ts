import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkUserSession() {
  try {
    console.log('🔍 Verificando usuários no banco...\n');
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            bankAccounts: true,
            creditCards: true,
            transactions: true,
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (users.length === 0) {
      console.log('❌ Nenhum usuário encontrado no banco!');
      return;
    }

    console.log(`✅ Encontrados ${users.length} usuário(s):\n`);
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name || 'Sem nome'} (${user.email})`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Status: ${user.status}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Criado em: ${user.createdAt.toLocaleString('pt-BR')}`);
      console.log(`   Contas bancárias: ${user._count.bankAccounts}`);
      console.log(`   Cartões de crédito: ${user._count.creditCards}`);
      console.log(`   Transações: ${user._count.transactions}`);
      console.log('');
    });

    // Verificar sessões ativas
    console.log('\n🔍 Verificando sessões ativas...\n');
    const sessions = await prisma.session.findMany({
      select: {
        id: true,
        userId: true,
        expires: true,
        user: {
          select: {
            email: true,
            name: true
          }
        }
      },
      where: {
        expires: {
          gte: new Date()
        }
      }
    });

    if (sessions.length === 0) {
      console.log('⚠️ Nenhuma sessão ativa encontrada');
    } else {
      console.log(`✅ ${sessions.length} sessão(ões) ativa(s):\n`);
      sessions.forEach((session, index) => {
        console.log(`${index + 1}. ${session.user.name} (${session.user.email})`);
        console.log(`   Session ID: ${session.id}`);
        console.log(`   User ID: ${session.userId}`);
        console.log(`   Expira em: ${session.expires.toLocaleString('pt-BR')}`);
        console.log('');
      });
    }

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserSession();
