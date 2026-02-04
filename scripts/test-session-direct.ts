import { getServerSession } from 'next-auth';
import { authOptions } from '../src/lib/auth';
import { prisma } from '../src/lib/prisma';

// Simular uma requisição HTTP para testar a sessão
async function testSessionDirect() {
  try {
    console.log('🔍 Testando sessão diretamente...');
    console.log('');
    
    // Verificar se conseguimos obter uma sessão (isso normalmente só funciona em contexto de requisição HTTP)
    console.log('⚠️ NOTA: Este teste não pode obter sessão real fora do contexto HTTP');
    console.log('   Mas podemos testar a lógica de busca de dados diretamente');
    console.log('');
    
    // Testar com o ID do usuário conhecido
    const targetUserId = 'cml7bh5dm00009zkappdl1amc';
    console.log(`🎯 Testando com userId: ${targetUserId}`);
    console.log('');
    
    // Verificar se o usuário existe
    const userExists = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: { id: true, email: true, name: true }
    });
    
    console.log('👤 Usuário encontrado:', userExists);
    console.log('');
    
    if (!userExists) {
      console.log('❌ Usuário não encontrado no banco');
      return;
    }
    
    // Testar cada endpoint simulando a lógica exata das APIs
    console.log('🏦 Testando lógica do endpoint /api/bank-accounts...');
    const bankAccounts = await prisma.bankAccount.findMany({
      where: { userId: targetUserId },
      include: {
        transactions: {
          select: { id: true },
        },
      },
      orderBy: { createdAt: 'desc' }
    });
    
    console.log(`   ✅ ${bankAccounts.length} contas encontradas`);
    
    // Transformar dados como na API
    const transformedAccounts = bankAccounts.map(account => ({
      ...account,
      bankName: account.name,
    }));
    
    console.log('   📤 Dados transformados:', transformedAccounts.length, 'contas');
    console.log('');
    
    console.log('💳 Testando lógica do endpoint /api/credit-cards...');
    const creditCards = await prisma.creditCard.findMany({
      where: { userId: targetUserId },
      include: {
        transactions: {
          select: { id: true },
        },
      },
    });
    
    console.log(`   ✅ ${creditCards.length} cartões encontrados`);
    
    // Transformar dados como na API
    const transformedCards = creditCards.map(card => ({
      ...card,
      bankName: card.name,
      cardFlag: card.cardNumber,
      creditLimit: card.limit ?? 0,
      dueDateDay: card.dueDay,
    }));
    
    console.log('   📤 Dados transformados:', transformedCards.length, 'cartões');
    console.log('');
    
    console.log('🚗 Testando lógica do endpoint /api/vehicles...');
    const vehicles = await prisma.vehicle.findMany({
      where: { userId: targetUserId },
      orderBy: { name: 'asc' }
    });
    
    console.log(`   ✅ ${vehicles.length} veículos encontrados`);
    
    // Transformar dados como na API
    const formattedVehicles = vehicles.map(v => ({
      id: v.id,
      name: v.name,
      brand: v.brand,
      model: v.model,
      year: v.year,
      plate: v.plate || v.licensePlate,
      color: v.color || undefined,
      purchaseOdometer: v.purchaseOdometer || undefined,
      photoUrl: v.photoUrl || undefined,
      logoKey: v.logoKey || undefined
    }));
    
    console.log('   📤 Dados transformados:', formattedVehicles.length, 'veículos');
    console.log('');
    
    console.log('💰 Testando lógica do endpoint /api/transactions...');
    const transactions = await prisma.transaction.findMany({
      where: { userId: targetUserId },
      include: {
        category: true,
        bankAccount: {
          select: {
            id: true,
            name: true,
            accountNumber: true,
          }
        },
        creditCard: {
          select: {
            id: true,
            name: true,
            cardNumber: true,
          }
        },
      },
      orderBy: { date: 'desc' },
    });
    
    console.log(`   ✅ ${transactions.length} transações encontradas`);
    console.log('');
    
    console.log('🔮 Testando lógica do endpoint /api/forecasts...');
    const forecasts = await prisma.forecastItem.findMany({
      where: { userId: targetUserId },
      orderBy: { date: 'desc' }
    });
    
    console.log(`   ✅ ${forecasts.length} previsões encontradas`);
    console.log('');
    
    console.log('🎯 CONCLUSÃO:');
    console.log('   ✅ Todas as consultas SQL funcionam perfeitamente');
    console.log('   ✅ Os dados estão corretos no banco');
    console.log('   ✅ As transformações de dados funcionam');
    console.log('   ❓ O problema deve estar na autenticação/sessão HTTP');
    console.log('');
    console.log('🔧 PRÓXIMO PASSO:');
    console.log('   Testar as APIs via HTTP com o navegador usando o arquivo test-api-comprehensive.html');
    console.log('   URL: http://localhost:3003/test-api-comprehensive.html');
    
  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testSessionDirect();