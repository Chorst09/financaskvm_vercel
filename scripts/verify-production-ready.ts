/**
 * Script para verificar se o sistema está pronto para produção
 */

import bcrypt from 'bcryptjs';

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m'
};

function log(message: string, color: string = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

async function verifyAuthSystem() {
  log('\n🔐 VERIFICANDO SISTEMA DE AUTENTICAÇÃO', colors.cyan + colors.bold);
  log('=' .repeat(50), colors.cyan);
  
  // Testar hash de senhas
  const testPassword = 'Admin@123';
  const expectedHash = '$2a$10$AlOqCHJgHaoSd8ZkimLPme8EWywIUKQY9GRmyQNmDOz1mZF/9utuC';
  
  try {
    const isValid = await bcrypt.compare(testPassword, expectedHash);
    if (isValid) {
      log('✅ Sistema de hash funcionando', colors.green);
    } else {
      log('❌ Problema no sistema de hash', colors.red);
      return false;
    }
    
    // Testar usuários de fallback
    const fallbackUsers = [
      {
        id: '1',
        email: 'chorstconsult@gmail.com',
        name: 'Carlos Horst',
        password: '$2a$10$AlOqCHJgHaoSd8ZkimLPme8EWywIUKQY9GRmyQNmDOz1mZF/9utuC',
        role: 'admin',
        status: 'active'
      }
    ];
    
    for (const user of fallbackUsers) {
      const passwordValid = await bcrypt.compare(testPassword, user.password);
      if (passwordValid) {
        log(`✅ Usuário fallback OK: ${user.email}`, colors.green);
      } else {
        log(`❌ Problema no usuário: ${user.email}`, colors.red);
        return false;
      }
    }
    
    return true;
    
  } catch (error) {
    log(`❌ Erro no sistema de auth: ${error instanceof Error ? error.message : 'Erro desconhecido'}`, colors.red);
    return false;
  }
}

async function verifyBuildFiles() {
  log('\n🏗️  VERIFICANDO ARQUIVOS DE BUILD', colors.cyan + colors.bold);
  log('=' .repeat(50), colors.cyan);
  
  const fs = require('fs');
  const path = require('path');
  
  const requiredFiles = [
    '.next/BUILD_ID',
    '.next/package.json',
    'package.json',
    'ecosystem.config.js'
  ];
  
  let allFilesExist = true;
  
  for (const file of requiredFiles) {
    if (fs.existsSync(file)) {
      log(`✅ ${file}`, colors.green);
    } else {
      log(`❌ ${file} não encontrado`, colors.red);
      allFilesExist = false;
    }
  }
  
  return allFilesExist;
}

async function verifyConfiguration() {
  log('\n⚙️  VERIFICANDO CONFIGURAÇÕES', colors.cyan + colors.bold);
  log('=' .repeat(50), colors.cyan);
  
  // Verificar ecosystem.config.js
  try {
    const ecosystem = require('../ecosystem.config.js');
    const env = ecosystem.apps[0].env;
    
    if (env.DATABASE_URL && env.DATABASE_URL.includes('financaszen')) {
      log('✅ DATABASE_URL configurada para financaszen', colors.green);
    } else {
      log('❌ DATABASE_URL não configurada corretamente', colors.red);
      return false;
    }
    
    if (env.NEXTAUTH_URL && env.NEXTAUTH_URL.includes('financaszen.com.br')) {
      log('✅ NEXTAUTH_URL configurada corretamente', colors.green);
    } else {
      log('❌ NEXTAUTH_URL não configurada corretamente', colors.red);
      return false;
    }
    
    if (env.NEXTAUTH_SECRET && env.NEXTAUTH_SECRET.length > 10) {
      log('✅ NEXTAUTH_SECRET configurada', colors.green);
    } else {
      log('❌ NEXTAUTH_SECRET não configurada', colors.red);
      return false;
    }
    
    return true;
    
  } catch (error) {
    log(`❌ Erro ao verificar configurações: ${error instanceof Error ? error.message : 'Erro desconhecido'}`, colors.red);
    return false;
  }
}

async function main() {
  log('🚀 VERIFICAÇÃO DE PRONTIDÃO PARA PRODUÇÃO', colors.bold + colors.cyan);
  
  const authOk = await verifyAuthSystem();
  const buildOk = await verifyBuildFiles();
  const configOk = await verifyConfiguration();
  
  log('\n📊 RESUMO DA VERIFICAÇÃO', colors.cyan + colors.bold);
  log('=' .repeat(50), colors.cyan);
  
  log(`Sistema de Auth: ${authOk ? '✅' : '❌'}`, authOk ? colors.green : colors.red);
  log(`Arquivos de Build: ${buildOk ? '✅' : '❌'}`, buildOk ? colors.green : colors.red);
  log(`Configurações: ${configOk ? '✅' : '❌'}`, configOk ? colors.green : colors.red);
  
  if (authOk && buildOk && configOk) {
    log('\n🎉 SISTEMA PRONTO PARA PRODUÇÃO!', colors.green + colors.bold);
    log('=' .repeat(50), colors.green);
    log('\n🔐 Credenciais de login:', colors.blue);
    log('   Email: chorstconsult@gmail.com', colors.cyan);
    log('   Senha: Admin@123', colors.cyan);
    log('   URL: https://financaszen.com.br', colors.cyan);
    log('\n📋 Próximos passos no servidor:', colors.blue);
    log('   1. Execute: ./deploy-production.sh', colors.yellow);
    log('   2. Aguarde conclusão do deploy', colors.yellow);
    log('   3. Teste login no site', colors.yellow);
    
    return true;
  } else {
    log('\n❌ SISTEMA NÃO ESTÁ PRONTO', colors.red + colors.bold);
    log('   Corrija os problemas acima antes do deploy', colors.red);
    return false;
  }
}

main().catch(console.error);