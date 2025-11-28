#!/usr/bin/env node

const { execSync } = require('child_process');

console.log('🔧 Iniciando build...');

try {
  // 1. Gerar Prisma Client
  console.log('📦 Gerando Prisma Client...');
  execSync('npx prisma generate', { stdio: 'inherit' });
  
  // 2. Build do Next.js com variável para skip validação
  console.log('🏗️  Building Next.js...');
  const env = { ...process.env, SKIP_ENV_VALIDATION: 'true' };
  execSync('next build', { stdio: 'inherit', env });
  
  console.log('✅ Build concluído com sucesso!');
} catch (error) {
  console.error('❌ Erro durante o build:', error.message);
  process.exit(1);
}
