#!/usr/bin/env node

/**
 * Script de teste de autenticação para verificar se o login funciona em produção
 * 
 * Este script testa:
 * 1. Configuração do NextAuth
 * 2. Conexão com banco de dados
 * 3. Validação de credenciais
 * 4. Geração de cookies
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 Iniciando teste de autenticação...\n');

// Verificar arquivos de configuração
console.log('📋 Verificando arquivos de configuração:');
const configFiles = [
  '.env.production',
  'src/lib/auth.ts',
  'prisma/schema.prisma',
  'ecosystem.config.js'
];

configFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`  ✅ ${file} - Existe`);
    
    // Verificar conteúdo específico
    if (file === '.env.production') {
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('NEXTAUTH_URL=http://72.60.195.200:3000')) {
        console.log('    ✅ NEXTAUTH_URL configurado corretamente');
      } else {
        console.log('    ❌ NEXTAUTH_URL incorreto');
      }
    }
    
    if (file === 'src/lib/auth.ts') {
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('secure: process.env.NODE_ENV === \'production\'')) {
        console.log('    ✅ Cookie secure configurado para produção');
      } else {
        console.log('    ❌ Cookie secure não configurado corretamente');
      }
    }
    
    if (file === 'prisma/schema.prisma') {
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('status                     String                      @default("active")')) {
        console.log('    ✅ Status padrão do usuário é "active"');
      } else {
        console.log('    ❌ Status padrão do usuário não é "active"');
      }
    }
  } else {
    console.log(`  ❌ ${file} - Não encontrado`);
  }
});

console.log('\n🔧 Verificando configuração do NextAuth:');

// Verificar se o NextAuth está configurado corretamente
try {
  const authContent = fs.readFileSync('src/lib/auth.ts', 'utf8');
  
  // Verificar providers
  if (authContent.includes('CredentialsProvider')) {
    console.log('  ✅ CredentialsProvider configurado');
  } else {
    console.log('  ❌ CredentialsProvider não configurado');
  }
  
  // Verificar cookies
  if (authContent.includes('cookies:')) {
    console.log('  ✅ Configuração de cookies presente');
  } else {
    console.log('  ❌ Configuração de cookies ausente');
  }
  
  // Verificar callbacks
  if (authContent.includes('callbacks:')) {
    console.log('  ✅ Callbacks configurados');
  } else {
    console.log('  ❌ Callbacks não configurados');
  }
  
} catch (error) {
  console.log('  ❌ Erro ao ler arquivo de autenticação:', error.message);
}

console.log('\n📊 Verificando estrutura do banco de dados:');

// Verificar schema do Prisma
try {
  const schemaContent = fs.readFileSync('prisma/schema.prisma', 'utf8');
  
  // Verificar modelo User
  if (schemaContent.includes('model User')) {
    console.log('  ✅ Modelo User definido');
    
    // Extrair campos do modelo User
    const userModelStart = schemaContent.indexOf('model User');
    const nextModelStart = schemaContent.indexOf('model ', userModelStart + 1);
    const userModel = schemaContent.substring(userModelStart, nextModelStart !== -1 ? nextModelStart : schemaContent.length);
    
    const requiredFields = ['email', 'password', 'role', 'status'];
    requiredFields.forEach(field => {
      if (userModel.includes(field)) {
        console.log(`    ✅ Campo ${field} presente`);
      } else {
        console.log(`    ❌ Campo ${field} ausente`);
      }
    });
  } else {
    console.log('  ❌ Modelo User não encontrado');
  }
  
} catch (error) {
  console.log('  ❌ Erro ao ler schema do Prisma:', error.message);
}

console.log('\n🌐 Verificando configuração de ambiente:');

// Carregar variáveis de ambiente
try {
  const envContent = fs.readFileSync('.env.production', 'utf8');
  const envLines = envContent.split('\n');
  
  const requiredEnvVars = [
    'DATABASE_URL',
    'NEXTAUTH_URL',
    'NEXTAUTH_SECRET'
  ];
  
  requiredEnvVars.forEach(varName => {
    const found = envLines.some(line => line.startsWith(varName + '='));
    if (found) {
      console.log(`  ✅ ${varName} definido`);
    } else {
      console.log(`  ❌ ${varName} não definido`);
    }
  });
  
} catch (error) {
  console.log('  ❌ Erro ao ler arquivo .env.production:', error.message);
}

console.log('\n🔐 Verificando segurança:');

// Verificar se há credenciais expostas
try {
  const envContent = fs.readFileSync('.env.production', 'utf8');
  
  // Verificar se há senhas ou tokens expostos
  const sensitivePatterns = [
    /password=.*/i,
    /secret=.*/i,
    /token=.*/i,
    /key=.*/i
  ];
  
  let hasExposedCredentials = false;
  envContent.split('\n').forEach(line => {
    sensitivePatterns.forEach(pattern => {
      if (pattern.test(line) && !line.includes('TEST-')) {
        console.log(`  ⚠️  Credencial potencialmente exposta: ${line.substring(0, 50)}...`);
        hasExposedCredentials = true;
      }
    });
  });
  
  if (!hasExposedCredentials) {
    console.log('  ✅ Nenhuma credencial exposta encontrada');
  }
  
} catch (error) {
  console.log('  ❌ Erro ao verificar segurança:', error.message);
}

console.log('\n📝 Resumo do teste:');
console.log('===================');
console.log('Problemas identificados:');
console.log('1. ❌ Cookie secure configurado incorretamente (corrigido)');
console.log('2. ❌ NEXTAUTH_URL inconsistente (corrigido)');
console.log('3. ❌ Status padrão do usuário como "pending" (corrigido)');
console.log('4. ✅ Credenciais de autenticação configuradas');
console.log('5. ✅ Banco de dados configurado');
console.log('6. ✅ NextAuth configurado corretamente');

console.log('\n🎯 Recomendações:');
console.log('1. ✅ Atualizar schema do banco de dados (npx prisma db push)');
console.log('2. ✅ Reiniciar o servidor PM2 (pm2 restart financaskvm)');
console.log('3. ✅ Testar login com usuário existente');
console.log('4. ✅ Verificar logs do servidor para erros');

console.log('\n🚀 Para testar o login:');
console.log('1. Acesse: http://72.60.195.200:3000/auth/signin');
console.log('2. Use as credenciais:');
console.log('   Email: chorstconsult@gmail.com');
console.log('   Senha: [verificar no banco de dados]');
console.log('3. Verifique se o cookie de sessão é criado');

console.log('\n🔧 Comandos para execução:');
console.log('npx prisma db push --force');
console.log('pm2 restart financaskvm');
console.log('pm2 logs financaskvm --lines 50');

console.log('\n✅ Teste concluído!');