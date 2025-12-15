// Script para testar a atualização dos planos em produção
const fetch = require('node-fetch');

async function testUpdate() {
  try {
    console.log('🔍 Testando debug endpoint...');
    
    // Primeiro, verificar os valores atuais
    const debugResponse = await fetch('https://financas-neon-7zj3jbtdo-chorstconsult-6872s-projects.vercel.app/api/debug-plans');
    const debugData = await debugResponse.json();
    
    console.log('📋 Valores atuais:', debugData);
    
    if (debugData.plans) {
      debugData.plans.forEach(plan => {
        console.log(`   - ${plan.displayName}: R$ ${plan.price.toFixed(2)} (${plan.durationDays} dias)`);
      });
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

testUpdate();