import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testForecastInstallment() {
  try {
    console.log('🧪 Testando criação de previsão parcelada com cartão...\n');
    
    // Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado');
      return;
    }
    
    console.log('✅ Usuário encontrado:', user.email);
    console.log('👤 User ID:', user.id);
    console.log('');
    
    // Buscar cartões do usuário
    const creditCards = await prisma.creditCard.findMany({
      where: { userId: user.id }
    });
    
    console.log('💳 Cartões encontrados:', creditCards.length);
    creditCards.forEach(card => {
      console.log(`   - ${card.name} (ID: ${card.id})`);
    });
    console.log('');
    
    if (creditCards.length === 0) {
      console.log('⚠️  Nenhum cartão encontrado. Criando um cartão de teste...');
      
      const testCard = await prisma.creditCard.create({
        data: {
          userId: user.id,
          name: 'Cartão Teste',
          cardNumber: '****1234',
          limit: 5000,
          currentBalance: 0,
          dueDay: 10,
          closingDay: 5,
        }
      });
      
      console.log('✅ Cartão de teste criado:', testCard.id);
      creditCards.push(testCard);
      console.log('');
    }
    
    const selectedCard = creditCards[0];
    console.log('🎯 Usando cartão:', selectedCard.name);
    console.log('');
    
    // Criar previsão parcelada de teste
    console.log('📝 Criando previsão parcelada...');
    
    const installmentId = `test-${Date.now()}`;
    const baseDate = new Date();
    baseDate.setDate(1); // Primeiro dia do mês
    
    const forecasts = [];
    for (let i = 1; i <= 3; i++) {
      const forecastDate = new Date(baseDate);
      forecastDate.setMonth(forecastDate.getMonth() + (i - 1));
      
      const forecast = await prisma.forecastItem.create({
        data: {
          userId: user.id,
          description: 'Teste Notebook Dell',
          amount: -500,
          type: 'expense',
          category: 'Cartão de Crédito',
          date: forecastDate,
          creditCardId: selectedCard.id,
          isFixed: false,
          installmentId: installmentId,
          currentInstallment: i,
          totalInstallments: 3,
        }
      });
      
      forecasts.push(forecast);
      console.log(`   ✅ Parcela ${i}/3 criada: ${forecast.id}`);
    }
    
    console.log('');
    console.log('✅ Previsão parcelada criada com sucesso!');
    console.log('📊 Total de parcelas:', forecasts.length);
    console.log('');
    
    // Verificar se as previsões foram salvas corretamente
    console.log('🔍 Verificando previsões criadas...');
    
    const savedForecasts = await prisma.forecastItem.findMany({
      where: {
        installmentId: installmentId
      },
      orderBy: {
        currentInstallment: 'asc'
      }
    });
    
    console.log('📋 Previsões encontradas:', savedForecasts.length);
    savedForecasts.forEach(f => {
      console.log(`   Parcela ${f.currentInstallment}/${f.totalInstallments}:`);
      console.log(`      Descrição: ${f.description}`);
      console.log(`      Valor: R$ ${Math.abs(f.amount).toFixed(2)}`);
      console.log(`      Cartão ID: ${f.creditCardId || 'VAZIO ❌'}`);
      console.log(`      Data: ${f.date.toISOString().split('T')[0]}`);
      console.log('');
    });
    
    // Verificar se o cartão está associado
    const withoutCard = savedForecasts.filter(f => !f.creditCardId);
    if (withoutCard.length > 0) {
      console.log('❌ PROBLEMA: ' + withoutCard.length + ' parcela(s) sem cartão associado!');
    } else {
      console.log('✅ SUCESSO: Todas as parcelas têm cartão associado!');
    }
    
    console.log('');
    console.log('🧹 Limpando dados de teste...');
    
    // Deletar previsões de teste
    await prisma.forecastItem.deleteMany({
      where: {
        installmentId: installmentId
      }
    });
    
    console.log('✅ Dados de teste removidos');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testForecastInstallment();
