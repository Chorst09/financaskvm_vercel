import { prisma } from '../src/lib/prisma';

async function main() {
  // Buscar todas as transações (que incluem previsões)
  const transactions = await prisma.transaction.findMany({
    where: {
      creditCardId: { not: null }
    },
    select: {
      id: true,
      description: true,
      amount: true,
      type: true,
      creditCardId: true,
      creditCard: {
        select: {
          name: true,
          cardNumber: true
        }
      }
    }
  });
  
  console.log('📊 Transações com cartão de crédito:');
  console.log(JSON.stringify(transactions, null, 2));
  
  // Agrupar por cartão
  const byCard: Record<string, number> = {};
  transactions.forEach(t => {
    if (t.creditCardId && t.type === 'expense') {
      byCard[t.creditCardId] = (byCard[t.creditCardId] || 0) + Math.abs(t.amount);
    }
  });
  
  console.log('\n💳 Total previsto por cartão:');
  Object.entries(byCard).forEach(([cardId, total]) => {
    const card = transactions.find(t => t.creditCardId === cardId)?.creditCard;
    console.log(`   ${card?.name}: R$ ${total.toFixed(2)}`);
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
