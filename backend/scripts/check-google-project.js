#!/usr/bin/env node

/**
 * Script para verificar se as credenciais do Google são do mesmo projeto
 */

require('dotenv').config({ path: '.env.local' });

console.log('\n🔍 Verificando Credenciais do Google...\n');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const apiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;
const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

// Extrair número do projeto do Client ID
// Formato: 123456789-xxx.apps.googleusercontent.com
const extractProjectNumber = (clientId) => {
  if (!clientId) return null;
  const match = clientId.match(/^(\d+)-/);
  return match ? match[1] : null;
};

const projectNumber = extractProjectNumber(clientId);

console.log('📋 Credenciais Encontradas:\n');

if (apiKey) {
  console.log(`✅ NEXT_PUBLIC_GOOGLE_API_KEY`);
  console.log(`   ${apiKey.substring(0, 15)}...`);
  console.log(`   Comprimento: ${apiKey.length} caracteres\n`);
} else {
  console.log(`❌ NEXT_PUBLIC_GOOGLE_API_KEY não encontrada\n`);
}

if (clientId) {
  console.log(`✅ GOOGLE_CLIENT_ID`);
  console.log(`   ${clientId.substring(0, 30)}...`);
  if (projectNumber) {
    console.log(`   📌 Número do Projeto: ${projectNumber}\n`);
  }
} else {
  console.log(`❌ GOOGLE_CLIENT_ID não encontrada\n`);
}

if (clientSecret) {
  console.log(`✅ GOOGLE_CLIENT_SECRET`);
  console.log(`   ${clientSecret.substring(0, 15)}...\n`);
} else {
  console.log(`❌ GOOGLE_CLIENT_SECRET não encontrada\n`);
}

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

// Verificar se há problema de projeto diferente
if (apiKey && clientId) {
  console.log('⚠️  IMPORTANTE: Erro "400 INVALID_ARGUMENT"\n');
  console.log('Este erro ocorre quando a API Key e o Client ID são de projetos diferentes.\n');
  console.log('📝 Para corrigir:\n');
  console.log(`1. Acesse: https://console.cloud.google.com/apis/credentials\n`);
  console.log(`2. Procure pelo Client ID que começa com: ${projectNumber}-\n`);
  console.log(`3. Anote o nome do projeto onde ele está\n`);
  console.log(`4. No MESMO projeto, crie uma nova API Key\n`);
  console.log(`5. Substitua a API Key no arquivo .env.local\n`);
  console.log(`6. Reinicie o servidor: npm run dev\n`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  console.log('🔗 Links Úteis:\n');
  console.log(`   Credentials: https://console.cloud.google.com/apis/credentials`);
  console.log(`   API Library: https://console.cloud.google.com/apis/library`);
  console.log(`   OAuth Consent: https://console.cloud.google.com/apis/credentials/consent\n`);
  
  console.log('📚 Documentação Completa:\n');
  console.log(`   Veja: CORRIGIR_ERRO_API_KEY.md\n`);
}
