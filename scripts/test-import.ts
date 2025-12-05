import * as fs from 'fs';
import * as path from 'path';

const backupPath = path.join(process.cwd(), 'backup.json');
const data = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));

console.log('📊 Resumo do arquivo de backup:\n');
console.log(`✅ Categorias (customCategories): ${data.customCategories?.length || 0}`);
console.log(`✅ Contas bancárias: ${data.bankAccounts?.length || 0}`);
console.log(`✅ Cartões de crédito: ${data.creditCards?.length || 0}`);
console.log(`✅ Transações: ${data.transactions?.length || 0}`);
console.log(`✅ Veículos: ${data.vehicles?.length || 0}`);
console.log(`✅ Metas financeiras: ${data.financialGoals?.length || 0}`);
console.log(`✅ Investimentos: ${data.fixedIncomeAssets?.length || 0} + ${data.variableIncomeAssets?.length || 0}`);
console.log(`✅ Viagens: ${data.travelEvents?.length || 0}`);
console.log(`✅ Reformas: ${data.renovations?.length || 0}`);

console.log('\n📝 Primeiras 3 transações:');
if (data.transactions && data.transactions.length > 0) {
  data.transactions.slice(0, 3).forEach((t: any, i: number) => {
    console.log(`\n${i + 1}. ${t.description}`);
    console.log(`   Valor: R$ ${t.amount}`);
    console.log(`   Tipo: ${t.type}`);
    console.log(`   Data: ${t.date}`);
    console.log(`   Categoria: ${t.category || 'N/A'}`);
    console.log(`   Status: ${t.status || 'N/A'}`);
  });
}

console.log('\n🚗 Veículos:');
if (data.vehicles && data.vehicles.length > 0) {
  data.vehicles.forEach((v: any) => {
    console.log(`\n- ${v.name}`);
    console.log(`  Marca: ${v.brand}`);
    console.log(`  Modelo: ${v.model}`);
    console.log(`  Ano: ${v.year}`);
    console.log(`  Placa: ${v.plate || v.licensePlate || 'N/A'}`);
  });
}
