#!/usr/bin/env npx tsx

/**
 * Script para preparar arquivo de sincronização e gerar instruções
 */

import * as fs from 'fs';
import * as path from 'path';

async function prepareSyncFile() {
  console.log('📋 Preparando arquivo para sincronização...\n');

  const backupDir = path.join(process.cwd(), 'public', 'Backup');
  
  // Encontrar o arquivo de exportação mais recente
  const files = fs.readdirSync(backupDir)
    .filter(file => file.startsWith('export-production-'))
    .sort()
    .reverse();

  if (files.length === 0) {
    console.log('❌ Nenhum arquivo de exportação encontrado.');
    console.log('Execute primeiro: npx tsx scripts/export-for-production.ts');
    return;
  }

  const latestFile = files[0];
  const filePath = path.join(backupDir, latestFile);
  const fileStats = fs.statSync(filePath);
  
  console.log('📁 ARQUIVO DE SINCRONIZAÇÃO ENCONTRADO:');
  console.log(`   Nome: ${latestFile}`);
  console.log(`   Tamanho: ${(fileStats.size / 1024).toFixed(2)} KB`);
  console.log(`   Criado: ${fileStats.birthtime.toLocaleString()}`);
  console.log(`   Caminho: ${filePath}`);

  // Verificar conteúdo do arquivo
  try {
    const content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    
    console.log('\n📊 CONTEÚDO DO ARQUIVO:');
    console.log(`   Usuário: ${content.userEmail}`);
    console.log(`   Data de exportação: ${new Date(content.exportDate).toLocaleString()}`);
    console.log(`   Domínio de destino: ${content.targetDomain}`);
    
    const stats = {
      vehicles: content.vehicles?.length || 0,
      vehicleExpenses: content.vehicleExpenses?.length || 0,
      forecastItems: content.forecastItems?.length || 0,
      financialGoals: content.financialGoals?.length || 0,
      renovations: content.renovations?.length || 0,
      bankAccounts: content.bankAccounts?.length || 0,
      creditCards: content.creditCards?.length || 0,
      transactions: content.transactions?.length || 0,
      categories: content.categories?.length || 0
    };

    const total = Object.values(stats).reduce((sum, count) => sum + count, 0);

    console.log('\n📈 ESTATÍSTICAS:');
    console.log(`   🚗 Veículos: ${stats.vehicles}`);
    console.log(`   ⛽ Despesas de veículos: ${stats.vehicleExpenses}`);
    console.log(`   📊 Previsões: ${stats.forecastItems}`);
    console.log(`   🎯 Metas financeiras: ${stats.financialGoals}`);
    console.log(`   🏠 Reformas: ${stats.renovations}`);
    console.log(`   🏦 Contas bancárias: ${stats.bankAccounts}`);
    console.log(`   💳 Cartões de crédito: ${stats.creditCards}`);
    console.log(`   💰 Transações: ${stats.transactions}`);
    console.log(`   🏷️ Categorias: ${stats.categories}`);
    console.log(`   📊 TOTAL: ${total} itens`);

  } catch (error) {
    console.log('⚠️ Erro ao ler conteúdo do arquivo:', error);
  }

  console.log('\n🌐 INSTRUÇÕES PARA SINCRONIZAÇÃO:');
  console.log('1. Acesse: https://www.financaszen.com.br');
  console.log('2. Faça login com: chorstconsult@gmail.com');
  console.log('3. Vá em: Configurações → Backup Local → Importar Dados');
  console.log(`4. Selecione o arquivo: ${latestFile}`);
  console.log('5. Confirme a importação');

  console.log('\n💡 DICAS:');
  console.log('• Faça backup dos dados atuais antes de importar');
  console.log('• A importação pode levar alguns minutos');
  console.log('• Aguarde a confirmação antes de fechar a página');
  console.log('• Verifique se todos os dados apareceram após a importação');

  console.log('\n📂 LOCALIZAÇÃO DO ARQUIVO:');
  console.log(`   ${filePath}`);

  // Copiar arquivo para área de trabalho se possível
  try {
    const os = require('os');
    const desktopPath = path.join(os.homedir(), 'Desktop', latestFile);
    fs.copyFileSync(filePath, desktopPath);
    console.log(`\n📋 Arquivo copiado para a área de trabalho:`);
    console.log(`   ${desktopPath}`);
  } catch (error) {
    console.log('\nℹ️ Não foi possível copiar para a área de trabalho');
  }

  return { filePath, latestFile };
}

// Executar se chamado diretamente
if (require.main === module) {
  prepareSyncFile()
    .then(() => {
      console.log('\n✅ Arquivo preparado para sincronização!');
    })
    .catch((error) => {
      console.error('\n❌ Erro:', error);
    });
}

export { prepareSyncFile };