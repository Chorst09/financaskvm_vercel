import { prisma } from '../src/lib/prisma';

async function main() {
  const cards = await prisma.creditCard.findMany({
    select: {
      id: true,
      name: true,
      cardNumber: true,
      limit: true,
      dueDay: true,
      closingDay: true,
      logoKey: true,
      photoUrl: true,
    }
  });
  
  console.log('📊 Cartões no banco de dados:');
  console.log(JSON.stringify(cards, null, 2));
  
  if (cards.length === 0) {
    console.log('⚠️  Nenhum cartão encontrado no banco');
  } else {
    cards.forEach(card => {
      console.log(`\n🔍 Cartão: ${card.name}`);
      console.log(`   Limite: ${card.limit} (tipo: ${typeof card.limit})`);
      console.log(`   Vencimento: ${card.dueDay}`);
    });
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
