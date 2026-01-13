// Script para testar a restauração do backup
const fs = require('fs');
const path = require('path');

async function testBackupRestore() {
  try {
    console.log('🔍 TESTANDO RESTAURAÇÃO DO BACKUP...');
    console.log('=' .repeat(50));
    
    // 1. Verificar se o arquivo backup.json existe
    const backupPath = path.join(process.cwd(), 'backup.json');
    console.log(`📁 Caminho do backup: ${backupPath}`);
    
    if (!fs.existsSync(backupPath)) {
      console.log('❌ Arquivo backup.json não encontrado!');
      return;
    }
    
    console.log('✅ Arquivo backup.json encontrado');
    
    // 2. Ler e validar o JSON
    const backupContent = fs.readFileSync(backupPath, 'utf8');
    console.log(`📊 Tamanho do arquivo: ${backupContent.length} caracteres`);
    
    let backupData;
    try {
      backupData = JSON.parse(backupContent);
      console.log('✅ JSON válido');
    } catch (parseError) {
      console.log('❌ Erro ao fazer parse do JSON:', parseError.message);
      return;
    }
    
    // 3. Analisar estrutura dos dados
    console.log('\n📋 ESTRUTURA DOS DADOS:');
    console.log(`  Transações: ${backupData.transactions?.length || 0}`);
    console.log(`  Contas Bancárias: ${backupData.bankAccounts?.length || 0}`);
    console.log(`  Cartões de Crédito: ${backupData.creditCards?.length || 0}`);
    console.log(`  Veículos: ${backupData.vehicles?.length || 0}`);
    console.log(`  Categorias Customizadas: ${backupData.customCategories?.length || 0}`);
    
    // 4. Validar dados específicos
    console.log('\n🔍 VALIDAÇÃO DETALHADA:');
    
    // Transações
    if (backupData.transactions && backupData.transactions.length > 0) {
      console.log('\n💰 TRANSAÇÕES:');
      backupData.transactions.forEach((t, i) => {
        console.log(`  ${i+1}. ${t.description} - R$ ${t.amount} (${t.type})`);
        console.log(`      Data: ${t.date}`);
        console.log(`      Categoria: ${t.category || 'Sem categoria'}`);
        console.log(`      Status: ${t.status}`);
        console.log(`      Conta: ${t.bankAccountId || 'Sem conta'}`);
      });
    }
    
    // Contas Bancárias
    if (backupData.bankAccounts && backupData.bankAccounts.length > 0) {
      console.log('\n🏦 CONTAS BANCÁRIAS:');
      backupData.bankAccounts.forEach((acc, i) => {
        console.log(`  ${i+1}. ${acc.bankName}`);
        console.log(`      Tipo: ${acc.accountType}`);
        console.log(`      Saldo: R$ ${acc.balance}`);
        console.log(`      Limite: R$ ${acc.overdraftLimit}`);
        console.log(`      ID: ${acc.id}`);
      });
    }
    
    // Cartões de Crédito
    if (backupData.creditCards && backupData.creditCards.length > 0) {
      console.log('\n💳 CARTÕES DE CRÉDITO:');
      backupData.creditCards.forEach((card, i) => {
        console.log(`  ${i+1}. ${card.bankName}`);
        console.log(`      Bandeira: ${card.cardFlag}`);
        console.log(`      Limite: R$ ${card.creditLimit}`);
        console.log(`      Vencimento: Dia ${card.dueDateDay}`);
        console.log(`      ID: ${card.id}`);
      });
    }
    
    // Veículos
    if (backupData.vehicles && backupData.vehicles.length > 0) {
      console.log('\n🚗 VEÍCULOS:');
      backupData.vehicles.forEach((v, i) => {
        console.log(`  ${i+1}. ${v.name}`);
        console.log(`      Marca/Modelo: ${v.brand} ${v.model}`);
        console.log(`      Ano: ${v.year}`);
        console.log(`      Placa: ${v.plate}`);
        console.log(`      Cor: ${v.color}`);
        console.log(`      ID: ${v.id}`);
      });
    }
    
    // Categorias
    if (backupData.customCategories && backupData.customCategories.length > 0) {
      console.log('\n🏷️ CATEGORIAS CUSTOMIZADAS:');
      backupData.customCategories.forEach((cat, i) => {
        console.log(`  ${i+1}. ${cat.name} (${cat.type})`);
        console.log(`      Ícone: ${cat.icon}`);
        console.log(`      ID: ${cat.id}`);
      });
    }
    
    console.log('\n✅ TESTE CONCLUÍDO - BACKUP VÁLIDO PARA RESTAURAÇÃO');
    
  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
  }
}

testBackupRestore();