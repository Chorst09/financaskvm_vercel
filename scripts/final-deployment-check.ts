#!/usr/bin/env npx tsx

/**
 * Verificação final antes do deploy em produção
 * Este script verifica se todos os arquivos estão corretos
 */

import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

console.log('🔍 VERIFICAÇÃO FINAL PARA DEPLOY');
console.log('================================\n');

const checks = [
  {
    name: 'Arquivo de autenticação unificada',
    path: 'src/lib/auth-unified.ts',
    required: true
  },
  {
    name: 'Route handler NextAuth',
    path: 'src/app/api/auth/[...nextauth]/route.ts',
    required: true
  },
  {
    name: 'Configuração PM2',
    path: 'ecosystem.config.js',
    required: true
  },
  {
    name: 'Script de deploy',
    path: 'deploy-production.sh',
    required: true
  },
  {
    name: 'Schema Prisma',
    path: 'prisma/schema.prisma',
    required: true
  },
  {
    name: 'Package.json',
    path: 'package.json',
    required: true
  }
];

let allGood = true;

for (const check of checks) {
  const exists = existsSync(check.path);
  const status = exists ? '✅' : '❌';
  
  console.log(`${status} ${check.name}: ${check.path}`);
  
  if (!exists && check.required) {
    allGood = false;
  }
  
  // Verificações específicas
  if (exists) {
    try {
      const content = readFileSync(check.path, 'utf-8');
      
      if (check.path === 'src/lib/auth-unified.ts') {
        if (content.includes('FALLBACK_USERS')) {
          console.log('   ✅ Usuários de fallback configurados');
        } else {
          console.log('   ❌ Usuários de fallback não encontrados');
          allGood = false;
        }
        
        if (content.includes('chorstconsult@gmail.com')) {
          console.log('   ✅ Email de admin configurado');
        } else {
          console.log('   ❌ Email de admin não encontrado');
          allGood = false;
        }
      }
      
      if (check.path === 'ecosystem.config.js') {
        if (content.includes('postgresql://financas:Double%40%402026@127.0.0.1:5432/financaszen')) {
          console.log('   ✅ DATABASE_URL configurada corretamente');
        } else {
          console.log('   ❌ DATABASE_URL não configurada');
          allGood = false;
        }
        
        if (content.includes('financaszen.com.br')) {
          console.log('   ✅ NEXTAUTH_URL configurada');
        } else {
          console.log('   ❌ NEXTAUTH_URL não configurada');
          allGood = false;
        }
      }
      
      if (check.path === 'src/app/api/auth/[...nextauth]/route.ts') {
        if (content.includes('auth-unified')) {
          console.log('   ✅ Importando auth-unified');
        } else {
          console.log('   ❌ Não está importando auth-unified');
          allGood = false;
        }
      }
      
    } catch (error) {
      console.log(`   ⚠️  Erro ao ler arquivo: ${error}`);
    }
  }
}

console.log('\n================================');

if (allGood) {
  console.log('🎉 TUDO PRONTO PARA DEPLOY!');
  console.log('\n📋 INSTRUÇÕES PARA O SERVIDOR:');
  console.log('1. Conecte-se ao servidor: ssh root@209.50.241.25');
  console.log('2. Execute o comando: cd /root/financaskvm && git pull origin main && ./deploy-production.sh');
  console.log('\n🔐 CREDENCIAIS DE TESTE:');
  console.log('Email: chorstconsult@gmail.com');
  console.log('Senha: Admin@123');
  console.log('URL: https://financaszen.com.br');
} else {
  console.log('❌ PROBLEMAS ENCONTRADOS - CORRIJA ANTES DO DEPLOY');
  process.exit(1);
}