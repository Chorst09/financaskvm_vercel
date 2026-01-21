#!/usr/bin/env node

/**
 * Script para verificar configuração do Google Drive
 */

require('dotenv').config({ path: '.env.local' });

console.log('\n🔍 Verificando Configuração do Google Drive...\n');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const checks = [
  {
    name: 'NEXT_PUBLIC_GOOGLE_API_KEY',
    value: process.env.NEXT_PUBLIC_GOOGLE_API_KEY,
    required: true,
    description: 'API Key do Google',
  },
  {
    name: 'NEXT_PUBLIC_GOOGLE_CLIENT_ID',
    value: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    required: true,
    description: 'OAuth Client ID',
  },
  {
    name: 'GOOGLE_CLIENT_ID',
    value: process.env.GOOGLE_CLIENT_ID,
    required: true,
    description: 'OAuth Client ID (server)',
  },
  {
    name: 'GOOGLE_CLIENT_SECRET',
    value: process.env.GOOGLE_CLIENT_SECRET,
    required: true,
    description: 'OAuth Client Secret',
  },
];

let hasErrors = false;
let hasWarnings = false;

checks.forEach((check) => {
  const status = check.value ? '✅' : '❌';
  const isPlaceholder = check.value && (
    check.value.includes('COLE_') || 
    check.value.includes('your-') ||
    check.value.includes('SEU_')
  );
  
  if (!check.value && check.required) {
    console.log(`${status} ${check.name}`);
    console.log(`   ❌ FALTANDO - ${check.description}`);
    console.log(`   Configure em .env.local\n`);
    hasErrors = true;
  } else if (isPlaceholder) {
    console.log(`⚠️  ${check.name}`);
    console.log(`   ⚠️  PLACEHOLDER DETECTADO - ${check.description}`);
    console.log(`   Valor atual: ${check.value}`);
    console.log(`   Substitua pelo valor real do Google Cloud Console\n`);
    hasWarnings = true;
  } else if (check.value) {
    const preview = check.value.substring(0, 20) + '...';
    console.log(`${status} ${check.name}`);
    console.log(`   ${check.description}: ${preview}\n`);
  }
});

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

if (hasErrors || hasWarnings) {
  console.log('📋 PRÓXIMOS PASSOS:\n');
  
  if (hasWarnings) {
    console.log('1. Acesse: https://console.cloud.google.com/apis/credentials');
    console.log('2. Encontre suas credenciais OAuth 2.0');
    console.log('3. Copie o "Client Secret" (começa com GOCSPX-)');
    console.log('4. Cole no arquivo .env.local na variável GOOGLE_CLIENT_SECRET');
    console.log('5. Reinicie o servidor: npm run dev\n');
  }
  
  console.log('📖 Guia completo: docs/GOOGLE_SETUP_GUIDE.md\n');
  process.exit(1);
} else {
  console.log('✅ Todas as configurações estão corretas!\n');
  console.log('🚀 Você pode testar o Google Drive agora:\n');
  console.log('   1. Inicie o servidor: npm run dev');
  console.log('   2. Faça login no sistema');
  console.log('   3. Vá em Configurações');
  console.log('   4. Clique em "Conectar Google Drive"\n');
  process.exit(0);
}
