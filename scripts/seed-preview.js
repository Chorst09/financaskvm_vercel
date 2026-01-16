#!/usr/bin/env node

/**
 * Script de seed condicional para Preview Deployments
 * Só roda se ENABLE_SEED=true (configurado apenas em Preview)
 * 
 * PROTEÇÕES:
 * 1. Bloqueia execução em produção (VERCEL_ENV=production)
 * 2. Só roda se ENABLE_SEED=true
 * 3. Múltiplas camadas de segurança
 */

const { execSync } = require('child_process');

const shouldSeed = process.env.ENABLE_SEED === 'true';
const isProduction = process.env.VERCEL_ENV === 'production';
const vercelEnv = process.env.VERCEL_ENV || 'development';

console.log('\n🌱 ========================================');
console.log('   VERIFICAÇÃO DE SEED');
console.log('========================================');
console.log(`   ENABLE_SEED: ${process.env.ENABLE_SEED || 'não definido'}`);
console.log(`   VERCEL_ENV: ${vercelEnv}`);
console.log(`   NODE_ENV: ${process.env.NODE_ENV || 'não definido'}`);
console.log('========================================\n');

// PROTEÇÃO 1: Bloquear produção
if (isProduction) {
  console.log('🛡️  AMBIENTE DE PRODUÇÃO DETECTADO');
  console.log('⛔  SEED BLOQUEADO POR SEGURANÇA');
  console.log('✅  Continuando build sem seed...\n');
  process.exit(0);
}

// PROTEÇÃO 2: Verificar se seed está habilitado
if (!shouldSeed) {
  console.log('⏭️  Seed desabilitado');
  console.log('💡  Para habilitar, configure ENABLE_SEED=true');
  console.log('✅  Continuando build sem seed...\n');
  process.exit(0);
}

// Executar seed
console.log('✅ Condições atendidas - Rodando seed...');
console.log('📦 Ambiente: Preview/Development');
console.log('🌱 Populando banco com dados de teste...\n');

try {
  execSync('npx prisma db seed', { 
    stdio: 'inherit',
    env: process.env
  });
  
  console.log('\n✅ ========================================');
  console.log('   SEED CONCLUÍDO COM SUCESSO!');
  console.log('========================================');
  console.log('   👤 Usuário: teste@financaszen.com.br');
  console.log('   🔑 Senha: teste123');
  console.log('========================================\n');
  
  process.exit(0);
} catch (error) {
  console.error('\n❌ ========================================');
  console.error('   ERRO AO EXECUTAR SEED');
  console.error('========================================');
  console.error(error.message);
  console.error('========================================\n');
  
  // Não falhar o build por causa do seed
  // Em alguns casos, o seed pode falhar mas o app ainda funciona
  console.log('⚠️  Continuando build apesar do erro no seed...\n');
  process.exit(0);
}
