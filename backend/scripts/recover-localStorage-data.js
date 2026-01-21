// Script para recuperar dados do localStorage
// Este script deve ser executado no console do navegador onde os dados estavam

console.log('🔍 Verificando dados no localStorage...');

// Chaves de armazenamento usadas pela aplicação
const keys = [
  'financasZenVehicles',
  'financasZenForecastItems',
  'financasZenVehicleExpenses',
  'financasZenScheduledMaintenances'
];

const recoveredData = {};

keys.forEach(key => {
  const data = localStorage.getItem(key);
  if (data) {
    try {
      const parsed = JSON.parse(data);
      recoveredData[key] = parsed;
      console.log(`✅ ${key}: ${Array.isArray(parsed) ? parsed.length : 'N/A'} itens encontrados`);
    } catch (error) {
      console.log(`❌ ${key}: Erro ao fazer parse dos dados`);
    }
  } else {
    console.log(`⚠️ ${key}: Nenhum dado encontrado`);
  }
});

if (Object.keys(recoveredData).length > 0) {
  console.log('\n📋 Dados recuperados:');
  console.log(JSON.stringify(recoveredData, null, 2));
  
  console.log('\n💾 Para salvar os dados, copie o JSON acima e salve em um arquivo.');
  console.log('📧 Envie este arquivo para o desenvolvedor para migração para o banco de dados.');
} else {
  console.log('\n❌ Nenhum dado encontrado no localStorage.');
  console.log('Os dados podem ter sido perdidos ou você está em um navegador/dispositivo diferente.');
}

// Também verificar se há dados no sessionStorage
console.log('\n🔍 Verificando sessionStorage...');
keys.forEach(key => {
  const data = sessionStorage.getItem(key);
  if (data) {
    console.log(`✅ sessionStorage ${key}: Dados encontrados`);
  }
});