// Teste de criação de cartões duplicados
const { PrismaClient } = require('@prisma/client');

async function testDuplicateCards() {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔍 Testando criação de cartões com mesma bandeira...');
    
    const testUserId = 'cmk2t9dep00005eiuri6el19b';
    
    // Primeiro cartão Visa
    const card1Data = {
      userId: testUserId,
      name: 'Visa Itaú',
      cardNumber: 'Visa',
      limit: 5000,
      currentBalance: 0,
      dueDay: 10,
      closingDay: 5
    };
    
    console.log('📝 Criando primeiro cartão Visa...');
    const card1 = await prisma.creditCard.create({
      data: card1Data
    });
    console.log('✅ Primeiro cartão criado:', card1.id);
    
    // Segundo cartão Visa (mesma bandeira)
    const card2Data = {
      userId: testUserId,
      name: 'Visa Bradesco',
      cardNumber: 'Visa', // Mesma bandeira
      limit: 3000,
      currentBalance: 0,
      dueDay: 15,
      closingDay: 10
    };
    
    console.log('📝 Criando segundo cartão Visa...');
    const card2 = await prisma.creditCard.create({
      data: card2Data
    });
    console.log('✅ Segundo cartão criado:', card2.id);
    
    // Buscar todos os cartões
    const allCards = await prisma.creditCard.findMany({
      where: { userId: testUserId }
    });
    
    console.log(`✅ Total de cartões: ${allCards.length}`);
    allCards.forEach((card, index) => {
      console.log(`  ${index + 1}. ${card.name} (${card.cardNumber}) - Limite: R$ ${card.limit}`);
    });
    
  } catch (error) {
    console.error('❌ Erro ao criar cartões:', error.message);
    if (error.code) {
      console.error('Código do erro:', error.code);
    }
  } finally {
    await prisma.$disconnect();
  }
}

testDuplicateCards();