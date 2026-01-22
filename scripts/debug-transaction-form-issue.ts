#!/usr/bin/env npx tsx

/**
 * Script para debugar o problema do formulário de transações
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const USER_EMAIL = 'chorstconsult@gmail.com';

async function debugTransactionFormIssue() {
  console.log('🔍 DEBUGANDO PROBLEMA DO FORMULÁRIO DE TRANSAÇÕES\n');

  try {
    // 1. Verificar usuário
    const user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (!user) {
      throw new Error(`Usuário ${USER_EMAIL} não encontrado`);
    }

    console.log(`👤 Usuário: ${user.name} (${user.email})`);
    console.log(`🆔 User ID: ${user.id}\n`);

    // 2. Verificar cartões de crédito
    console.log('💳 VERIFICANDO CARTÕES DE CRÉDITO:');
    const creditCards = await prisma.creditCard.findMany({
      where: { userId: user.id }
    });

    console.log(`📊 Total de cartões: ${creditCards.length}`);
    
    if (creditCards.length === 0) {
      console.log('❌ PROBLEMA: Nenhum cartão encontrado!');
    } else {
      creditCards.forEach((card, index) => {
        console.log(`\n💳 Cartão ${index + 1}:`);
        console.log(`   🆔 ID: ${card.id}`);
        console.log(`   🏦 name: "${card.name}"`);
        console.log(`   💳 cardNumber: "${card.cardNumber}"`);
        console.log(`   💰 limit: ${card.limit}`);
        console.log(`   📅 dueDay: ${card.dueDay}`);
        console.log(`   📅 closingDay: ${card.closingDay}`);
      });
    }

    // 3. Verificar contas bancárias
    console.log('\n🏦 VERIFICANDO CONTAS BANCÁRIAS:');
    const bankAccounts = await prisma.bankAccount.findMany({
      where: { userId: user.id }
    });

    console.log(`📊 Total de contas: ${bankAccounts.length}`);
    
    if (bankAccounts.length === 0) {
      console.log('❌ PROBLEMA: Nenhuma conta encontrada!');
    } else {
      bankAccounts.forEach((account, index) => {
        console.log(`\n🏦 Conta ${index + 1}:`);
        console.log(`   🆔 ID: ${account.id}`);
        console.log(`   🏦 name: "${account.name}"`);
        console.log(`   🔢 accountNumber: "${account.accountNumber}"`);
        console.log(`   🏢 agency: "${account.agency}"`);
        console.log(`   💰 balance: ${account.balance}`);
        console.log(`   📋 accountType: "${account.accountType}"`);
      });
    }

    // 4. Simular transformação da API
    console.log('\n🔄 SIMULANDO TRANSFORMAÇÃO DA API:');
    
    console.log('\n💳 Cartões transformados (como na API):');
    const transformedCards = creditCards.map(card => ({
      ...card,
      bankName: card.name,
      cardFlag: card.cardNumber,
      creditLimit: card.limit ?? 0,
      dueDateDay: card.dueDay,
    }));
    
    console.log(JSON.stringify(transformedCards, null, 2));

    console.log('\n🏦 Contas transformadas (como na API):');
    const transformedAccounts = bankAccounts.map(account => ({
      ...account,
      bankName: account.name,
    }));
    
    console.log(JSON.stringify(transformedAccounts, null, 2));

    // 5. Verificar se há problemas de estrutura
    console.log('\n🔍 VERIFICANDO ESTRUTURA DOS DADOS:');
    
    const cardIssues = [];
    const accountIssues = [];
    
    creditCards.forEach((card, index) => {
      if (!card.id) cardIssues.push(`Cartão ${index + 1}: ID ausente`);
      if (!card.name) cardIssues.push(`Cartão ${index + 1}: name ausente`);
      if (!card.cardNumber) cardIssues.push(`Cartão ${index + 1}: cardNumber ausente`);
    });
    
    bankAccounts.forEach((account, index) => {
      if (!account.id) accountIssues.push(`Conta ${index + 1}: ID ausente`);
      if (!account.name) accountIssues.push(`Conta ${index + 1}: name ausente`);
    });
    
    if (cardIssues.length > 0) {
      console.log('❌ PROBLEMAS NOS CARTÕES:');
      cardIssues.forEach(issue => console.log(`   - ${issue}`));
    } else {
      console.log('✅ Estrutura dos cartões OK');
    }
    
    if (accountIssues.length > 0) {
      console.log('❌ PROBLEMAS NAS CONTAS:');
      accountIssues.forEach(issue => console.log(`   - ${issue}`));
    } else {
      console.log('✅ Estrutura das contas OK');
    }

    // 6. Resumo do diagnóstico
    console.log('\n📋 RESUMO DO DIAGNÓSTICO:');
    console.log(`   💳 Cartões disponíveis: ${creditCards.length}`);
    console.log(`   🏦 Contas disponíveis: ${bankAccounts.length}`);
    console.log(`   ❌ Problemas nos cartões: ${cardIssues.length}`);
    console.log(`   ❌ Problemas nas contas: ${accountIssues.length}`);
    
    if (creditCards.length > 0 && cardIssues.length === 0) {
      console.log('\n✅ DADOS DOS CARTÕES ESTÃO OK - O PROBLEMA PODE SER NO FRONTEND');
      console.log('🔍 Possíveis causas:');
      console.log('   1. Hook useCreditCards não está funcionando');
      console.log('   2. Problema de autenticação na API');
      console.log('   3. Erro no componente de formulário');
      console.log('   4. Cache do navegador');
    }

    console.log('\n✅ DEBUG CONCLUÍDO!');

  } catch (error) {
    console.error('❌ Erro no debug:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  debugTransactionFormIssue()
    .then(() => {
      console.log('\n🎉 Debug finalizado!');
    })
    .catch((error) => {
      console.error('\n💥 Falha no debug:', error);
      process.exit(1);
    });
}

export { debugTransactionFormIssue };