#!/usr/bin/env npx tsx

/**
 * Script para forçar sincronização entre banco de dados e frontend
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const USER_EMAIL = 'chorstconsult@gmail.com';

async function forceFrontendSync() {
  console.log('🔄 FORÇANDO SINCRONIZAÇÃO FRONTEND ↔ BANCO DE DADOS\n');

  try {
    // 1. Verificar usuário
    const user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (!user) {
      throw new Error(`Usuário ${USER_EMAIL} não encontrado`);
    }

    console.log(`👤 Usuário: ${user.name} (${user.email})`);

    // 2. Verificar dados no banco
    const [
      vehicles,
      vehicleExpenses,
      forecastItems,
      transactions,
      bankAccounts,
      creditCards,
      categories
    ] = await Promise.all([
      prisma.vehicle.findMany({ where: { userId: user.id } }),
      prisma.vehicleExpense.findMany({ where: { userId: user.id } }),
      prisma.forecastItem.findMany({ where: { userId: user.id } }),
      prisma.transaction.findMany({ where: { userId: user.id } }),
      prisma.bankAccount.findMany({ where: { userId: user.id } }),
      prisma.creditCard.findMany({ where: { userId: user.id } }),
      prisma.category.findMany({ where: { userId: user.id } })
    ]);

    console.log('\n📊 DADOS NO BANCO DE DADOS:');
    console.log(`   🚗 Veículos: ${vehicles.length}`);
    console.log(`   ⛽ Despesas de veículos: ${vehicleExpenses.length}`);
    console.log(`   📊 Previsões: ${forecastItems.length}`);
    console.log(`   💰 Transações: ${transactions.length}`);
    console.log(`   🏦 Contas bancárias: ${bankAccounts.length}`);
    console.log(`   💳 Cartões de crédito: ${creditCards.length}`);
    console.log(`   📂 Categorias: ${categories.length}`);

    // 3. Verificar APIs necessárias
    console.log('\n🔍 VERIFICANDO APIs NECESSÁRIAS...');

    const apiEndpoints = [
      '/api/vehicles',
      '/api/vehicle-expenses', 
      '/api/forecast',
      '/api/forecasts'
    ];

    for (const endpoint of apiEndpoints) {
      const apiPath = `src/app${endpoint}/route.ts`;
      const fs = await import('fs');
      
      if (fs.existsSync(apiPath)) {
        console.log(`   ✅ ${endpoint} - API existe`);
      } else {
        console.log(`   ❌ ${endpoint} - API NÃO EXISTE`);
      }
    }

    // 4. Mostrar dados específicos para debug
    if (vehicles.length > 0) {
      console.log('\n🚗 VEÍCULOS NO BANCO:');
      vehicles.forEach(vehicle => {
        console.log(`   - ${vehicle.name}: ${vehicle.brand} ${vehicle.model} (${vehicle.year})`);
        console.log(`     ID: ${vehicle.id}`);
        console.log(`     Placa: ${vehicle.licensePlate}`);
      });
    }

    if (vehicleExpenses.length > 0) {
      console.log('\n⛽ DESPESAS DE VEÍCULOS (primeiras 5):');
      vehicleExpenses.slice(0, 5).forEach(expense => {
        console.log(`   - ${expense.description}: R$ ${expense.amount}`);
        console.log(`     Data: ${expense.date.toISOString().split('T')[0]}`);
        console.log(`     Veículo ID: ${expense.vehicleId}`);
      });
    }

    if (forecastItems.length > 0) {
      console.log('\n📊 PREVISÕES (primeiras 5):');
      forecastItems.slice(0, 5).forEach(forecast => {
        console.log(`   - ${forecast.description}: R$ ${forecast.amount} (${forecast.type})`);
        console.log(`     Data: ${forecast.date.toISOString().split('T')[0]}`);
        console.log(`     Categoria: ${forecast.category}`);
      });
    }

    // 5. Instruções para sincronização manual
    console.log('\n🔧 PROBLEMA IDENTIFICADO:');
    console.log('Os hooks do frontend usam localStorage em vez do banco de dados.');
    console.log('Os dados estão no banco, mas não aparecem no frontend.');

    console.log('\n💡 SOLUÇÕES:');
    console.log('1. LIMPAR LOCALSTORAGE:');
    console.log('   - Abra o navegador (F12)');
    console.log('   - Vá em Application → Local Storage');
    console.log('   - Delete as chaves: financasZenVehicles, financasZenForecastItems, financasZenVehicleExpenses');
    console.log('   - Recarregue a página');

    console.log('\n2. FORÇAR SINCRONIZAÇÃO:');
    console.log('   - Os hooks têm função syncFromDatabase()');
    console.log('   - Elas são chamadas quando localStorage está vazio');
    console.log('   - Após limpar localStorage, os dados devem aparecer');

    console.log('\n3. VERIFICAR APIs:');
    console.log('   - Certifique-se que as APIs /api/vehicles, /api/forecast existem');
    console.log('   - Elas devem retornar os dados do banco para o usuário logado');

    // 6. Criar script de limpeza de localStorage
    const cleanupScript = `
// Execute este código no console do navegador (F12)
console.log('🧹 Limpando localStorage...');

// Limpar dados específicos
localStorage.removeItem('financasZenVehicles');
localStorage.removeItem('financasZenForecastItems'); 
localStorage.removeItem('financasZenVehicleExpenses');

// Limpar todos os dados do Finanças Zen (opcional)
Object.keys(localStorage).forEach(key => {
  if (key.startsWith('financasZen')) {
    localStorage.removeItem(key);
    console.log('Removido:', key);
  }
});

console.log('✅ localStorage limpo! Recarregue a página.');
location.reload();
`;

    const fs = await import('fs');
    fs.writeFileSync('cleanup-localstorage.js', cleanupScript);
    console.log('\n📄 Script de limpeza salvo em: cleanup-localstorage.js');

    return {
      vehicles: vehicles.length,
      vehicleExpenses: vehicleExpenses.length,
      forecastItems: forecastItems.length,
      transactions: transactions.length,
      total: vehicles.length + vehicleExpenses.length + forecastItems.length + transactions.length
    };

  } catch (error) {
    console.error('❌ Erro na análise:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  forceFrontendSync()
    .then((stats) => {
      console.log('\n✅ Análise concluída!');
      console.log(`📊 Total de itens no banco: ${stats.total}`);
      console.log('\n🎯 PRÓXIMOS PASSOS:');
      console.log('1. Abra o navegador na aplicação');
      console.log('2. Pressione F12 para abrir DevTools');
      console.log('3. Vá em Application → Local Storage');
      console.log('4. Delete as chaves que começam com "financasZen"');
      console.log('5. Recarregue a página');
      console.log('6. Os dados devem aparecer automaticamente');
    })
    .catch((error) => {
      console.error('\n❌ Falha na análise:', error);
      process.exit(1);
    });
}

export { forceFrontendSync };