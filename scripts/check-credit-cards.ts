/**
 * Script para verificar cartões de crédito no banco de dados
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkCreditCards() {
  console.log('💳 Verificando cartões de crédito...\n');

  try {
    const cards = await prisma.creditCard.findMany({
      include: {
        user: {
          select: {
            email: true,
            name: true,
          },
        },
      },
    });

    console.log(`📊 Total de cartões: ${cards.length}\n`);

    if (cards.length === 0) {
      console.log('❌ Nenhum cartão encontrado no banco de dados');
      return;
    }

    cards.forEach((card, index) => {
      console.log(`\n💳 Cartão ${index + 1}:`);
      console.log(`   ID: ${card.id}`);
      console.log(`   Nome: ${card.name}`);
      console.log(`   Número/Bandeira: ${card.cardNumber}`);
      console.log(`   Limite: R$ ${card.limit}`);
      console.log(`   Dia vencimento: ${card.dueDay}`);
      console.log(`   Dia fechamento: ${card.closingDay}`);
      console.log(`   Usuário: ${card.user.name} (${card.user.email})`);
    });

    console.log('\n' + '='.repeat(60));
    console.log('✅ Verificação concluída');
    console.log('='.repeat(60));

  } catch (error) {
    console.error('\n❌ Erro ao verificar cartões:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

checkCreditCards()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  });
