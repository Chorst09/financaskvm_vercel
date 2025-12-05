import * as fs from 'fs';
import * as path from 'path';

// Ler o arquivo backup.json ou backup-data.json
const backupPath = path.join(process.cwd(), 'backup-data.json');

if (!fs.existsSync(backupPath)) {
  console.log('❌ Arquivo backup-data.json não encontrado');
  console.log('Tentando backup.json...');
  
  const altPath = path.join(process.cwd(), 'backup.json');
  if (!fs.existsSync(altPath)) {
    console.log('❌ Nenhum arquivo de backup encontrado');
    process.exit(1);
  }
}

const data = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));

console.log('📊 Estrutura do arquivo de backup:\n');

// Analisar cada seção
const sections = [
  'categories',
  'bankAccounts', 
  'creditCards',
  'transactions',
  'forecastItems',
  'financialGoals',
  'investments',
  'vehicles',
  'vehicleExpenses',
  'renovations',
  'travels'
];

sections.forEach(section => {
  if (data[section]) {
    console.log(`\n✅ ${section}: ${data[section].length} itens`);
    
    if (data[section].length > 0) {
      const firstItem = data[section][0];
      console.log('   Campos do primeiro item:');
      Object.keys(firstItem).forEach(key => {
        const value = firstItem[key];
        const type = typeof value;
        const preview = type === 'string' && value.length > 50 
          ? value.substring(0, 50) + '...' 
          : value;
        console.log(`     - ${key}: ${type} = ${JSON.stringify(preview)}`);
      });
    }
  } else {
    console.log(`\n⚠️  ${section}: não encontrado`);
  }
});

// Verificar se há campos problemáticos
console.log('\n\n🔍 Verificando problemas comuns:\n');

if (data.bankAccounts) {
  const accountsWithoutName = data.bankAccounts.filter((a: any) => !a.name);
  if (accountsWithoutName.length > 0) {
    console.log(`❌ ${accountsWithoutName.length} contas bancárias sem campo 'name'`);
    console.log('   Exemplo:', JSON.stringify(accountsWithoutName[0], null, 2));
  } else {
    console.log('✅ Todas as contas bancárias têm campo "name"');
  }
}

if (data.creditCards) {
  const cardsWithoutName = data.creditCards.filter((c: any) => !c.name);
  if (cardsWithoutName.length > 0) {
    console.log(`❌ ${cardsWithoutName.length} cartões sem campo 'name'`);
    console.log('   Exemplo:', JSON.stringify(cardsWithoutName[0], null, 2));
  } else {
    console.log('✅ Todos os cartões têm campo "name"');
  }
}

if (data.vehicles) {
  const vehiclesWithoutName = data.vehicles.filter((v: any) => !v.name);
  if (vehiclesWithoutName.length > 0) {
    console.log(`❌ ${vehiclesWithoutName.length} veículos sem campo 'name'`);
    console.log('   Exemplo:', JSON.stringify(vehiclesWithoutName[0], null, 2));
  } else {
    console.log('✅ Todos os veículos têm campo "name"');
  }
}

if (data.transactions) {
  const transactionsWithIssues = data.transactions.filter((t: any) => 
    !t.description || !t.amount || !t.type || !t.date
  );
  if (transactionsWithIssues.length > 0) {
    console.log(`❌ ${transactionsWithIssues.length} transações com campos faltando`);
    console.log('   Exemplo:', JSON.stringify(transactionsWithIssues[0], null, 2));
  } else {
    console.log('✅ Todas as transações têm campos obrigatórios');
  }
}
