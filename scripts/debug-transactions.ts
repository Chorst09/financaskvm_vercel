import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function debug() {
  try {
    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('🔍 DEBUG - VERIFICANDO TRANSAÇÕES');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    // Obter usuário admin
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });

    if (!user) {
      console.log('❌ Usuário não encontrado');
      process.exit(1);
    }

    console.log(`✅ Usuário encontrado: ${user.email} (${user.id})`);
    console.log('');

    // Contar transações
    const transCount = await prisma.transaction.count({
      where: { userId: user.id }
    });
    console.log(`📊 Total de transações: ${transCount}`);

    // Listar primeiras 5 transações
    if (transCount > 0) {
      console.log('');
      console.log('📋 Primeiras 5 transações:');
      const transactions = await prisma.transaction.findMany({
        where: { userId: user.id },
        take: 5,
        orderBy: { date: 'desc' }
      });

      transactions.forEach((trans, idx) => {
        console.log(`  ${idx + 1}. ${trans.description} - R$ ${trans.amount} (${trans.date.toLocaleDateString('pt-BR')})`);
      });
    }

    // Contar contas
    const accountCount = await prisma.bankAccount.count({
      where: { userId: user.id }
    });
    console.log(`\n💰 Total de contas: ${accountCount}`);

    if (accountCount > 0) {
      const accounts = await prisma.bankAccount.findMany({
        where: { userId: user.id }
      });
      accounts.forEach((acc, idx) => {
        console.log(`  ${idx + 1}. ${acc.name} - Saldo: R$ ${acc.balance}`);
      });
    }

    // Contar cartões
    const cardCount = await prisma.creditCard.count({
      where: { userId: user.id }
    });
    console.log(`\n💳 Total de cartões: ${cardCount}`);

    if (cardCount > 0) {
      const cards = await prisma.creditCard.findMany({
        where: { userId: user.id }
      });
      cards.forEach((card, idx) => {
        console.log(`  ${idx + 1}. ${card.name} - Limite: R$ ${card.limit}`);
      });
    }

    // Contar categorias
    const categoryCount = await prisma.category.count({
      where: { userId: user.id }
    });
    console.log(`\n📂 Total de categorias: ${categoryCount}`);

    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ DEBUG CONCLUÍDO');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

    await prisma.$disconnect();
  } catch (error) {
    console.error(`❌ Erro: ${error instanceof Error ? error.message : String(error)}`);
    await prisma.$disconnect();
    process.exit(1);
  }
}

debug();
