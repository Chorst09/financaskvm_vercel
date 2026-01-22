#!/usr/bin/env npx tsx

/**
 * Script para testar a API de cartões de crédito
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const USER_EMAIL = 'chorstconsult@gmail.com';

async function testCreditCardsAPI() {
  console.log('🔄 TESTANDO API DE CARTÕES DE CRÉDITO\n');

  try {
    // 1. Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (!user) {
      throw new Error(`Usuário ${USER_EMAIL} não encontrado`);
    }

    console.log(`👤 Usuário: ${user.name} (${user.email})`);
    console.log(`🆔 User ID: ${user.id}\n`);

    // 2. Buscar cartões de crédito
    const cards = await prisma.creditCard.findMany({
      where: { userId: user.id },
      include: {
        transactions: {
          select: { id: true },
        },
      },
    });

    console.log('💳 CARTÕES ENCONTRADOS:');
    console.log(`📊 Total: ${cards.length}`);
    
    if (cards.length === 0) {
      console.log('❌ Nenhum cartão encontrado');
      return;
    }

    cards.forEach((card, index) => {
      console.log(`\n💳 Cartão ${index + 1}:`);
      console.log(`   🆔 ID: ${card.id}`);
      console.log(`   🏦 Nome: ${card.name}`);
      console.log(`   💳 Bandeira: ${card.cardNumber}`);
      console.log(`   💰 Limite: R$ ${card.limit}`);
      console.log(`   📅 Vencimento: Dia ${card.dueDay}`);
      console.log(`   📅 Fechamento: Dia ${card.closingDay}`);
      console.log(`   🔗 Transações: ${card.transactions.length}`);
    });

    // 3. Testar transformação de dados (como na API)
    console.log('\n🔄 TESTANDO TRANSFORMAÇÃO DE DADOS:');
    const transformedCards = cards.map(card => ({
      ...card,
      bankName: card.name,
      cardFlag: card.cardNumber,
      creditLimit: card.limit ?? 0,
      dueDateDay: card.dueDay,
    }));

    console.log('📤 Dados transformados:');
    transformedCards.forEach((card, index) => {
      console.log(`\n💳 Cartão Transformado ${index + 1}:`);
      console.log(`   🆔 ID: ${card.id}`);
      console.log(`   🏦 bankName: ${card.bankName}`);
      console.log(`   💳 cardFlag: ${card.cardFlag}`);
      console.log(`   💰 creditLimit: ${card.creditLimit}`);
      console.log(`   📅 dueDateDay: ${card.dueDateDay}`);
    });

    console.log('\n✅ TESTE CONCLUÍDO COM SUCESSO!');

  } catch (error) {
    console.error('❌ Erro no teste:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  testCreditCardsAPI()
    .then(() => {
      console.log('\n🎉 Teste finalizado!');
    })
    .catch((error) => {
      console.error('\n💥 Falha no teste:', error);
      process.exit(1);
    });
}

export { testCreditCardsAPI };