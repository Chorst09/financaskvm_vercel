/**
 * Script para adicionar familyId aos cartões de crédito
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixCreditCardsFamilyId() {
  console.log('💳 Corrigindo familyId dos cartões de crédito...\n');

  try {
    // Buscar todos os cartões
    const cards = await prisma.creditCard.findMany({
      select: {
        id: true,
        userId: true,
        name: true,
        familyId: true,
      },
    });

    console.log(`📊 Total de cartões: ${cards.length}\n`);

    let updated = 0;
    let skipped = 0;

    for (const card of cards) {
      console.log(`\n💳 Cartão: ${card.name}`);
      console.log(`   ID: ${card.id}`);
      console.log(`   User ID: ${card.userId}`);
      console.log(`   Family ID atual: ${card.familyId || 'NULL'}`);

      // Se já tem familyId, pular
      if (card.familyId) {
        console.log(`   ✅ Já tem familyId, pulando...`);
        skipped++;
        continue;
      }

      // Atualizar familyId = userId
      await prisma.creditCard.update({
        where: { id: card.id },
        data: { familyId: card.userId },
      });

      console.log(`   ✅ FamilyId atualizado para: ${card.userId}`);
      updated++;
    }

    console.log('\n' + '='.repeat(60));
    console.log('📊 RESUMO:');
    console.log('='.repeat(60));
    console.log(`Total de cartões: ${cards.length}`);
    console.log(`Atualizados: ${updated}`);
    console.log(`Pulados: ${skipped}`);
    console.log('='.repeat(60));

    console.log('\n✅ Correção concluída!');

  } catch (error) {
    console.error('\n❌ Erro:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

fixCreditCardsFamilyId()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  });
