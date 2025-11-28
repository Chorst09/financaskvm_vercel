#!/usr/bin/env node

const { execSync } = require('child_process');

console.log('🔧 Iniciando build...');

try {
  // 1. Gerar Prisma Client
  console.log('📦 Gerando Prisma Client...');
  execSync('npx prisma generate', { stdio: 'inherit' });
  
  // 2. Build do Next.js
  console.log('🏗️  Building Next.js...');
  execSync('next build', { stdio: 'inherit' });
  
  console.log('✅ Build concluído com sucesso!');
} catch (error) {
  console.error('❌ Erro durante o build:', error.message);
  process.exit(1);
}
