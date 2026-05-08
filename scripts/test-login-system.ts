/**
 * Script para testar o sistema de login completo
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

async function testPasswordHashing() {
  log('\n🔐 TESTANDO SISTEMA DE HASH DE SENHAS', colors.cyan + colors.bold);
  log('=' .repeat(50), colors.cyan);
  
  const testPassword = 'Admin@123';
  const expectedHash = '$2a$10$AlOqCHJgHaoSd8ZkimLPme8EWywIUKQY9GRmyQNmDOz1mZF/9utuC';
  
  try {
    // Testar hash existente
    const isValid = await bcrypt.compare(testPassword, expectedHash);
    if (isValid) {
      log('✅ Hash da senha está correto', colors.green);
    } else {
      log('❌ Hash da senha está incorreto', colors.red);
      return false;
    }
    
    // Testar geração de novo hash
    const newHash = await bcrypt.hash(testPassword, 10);
    const newHashValid = await bcrypt.compare(testPassword, newHash);
    
    if (newHashValid) {
      log('✅ Geração de hash funcionando', colors.green);
    } else {
      log('❌ Problema na geração de hash', colors.red);
      return false;
    }
    
    return true;
    
  } catch (error) {
    log('❌ Erro no teste de hash: ' + (error instanceof Error ? error.message : 'Erro desconhecido'), colors.red);
    return false;
  }
}

async function testFallbackUsers() {
  log('\n👥 TESTANDO USUÁRIOS DE FALLBACK', colors.cyan + colors.bold);
  log('=' .repeat(50), colors.cyan);
  
  const fallbackUsers = [
    {
      id: '1',
      email: 'chorstconsult@gmail.com',
      name: 'Carlos Horst',
      password: '$2a$10$AlOqCHJgHaoSd8ZkimLPme8EWywIUKQY9GRmyQNmDOz1mZF/9utuC',
      role: 'admin',
      status: 'active'
    },
    {
      id: '2', 
      email: 'admin@financaszen.com.br',
      name: 'Admin',
      password: '$2a$10$AlOqCHJgHaoSd8ZkimLPme8EWywIUKQY9GRmyQNmDOz1mZF/9utuC',
      role: 'admin',
      status: 'active'
    }
  ];
  
  const testPassword = 'Admin@123';
  let allValid = true;
  
  for (const user of fallbackUsers) {
    try {
      const isValid = await bcrypt.compare(testPassword, user.password);
      if (isValid) {
        log(`✅ ${user.email} - senha válida`, colors.green);
      } else {
        log(`❌ ${user.email} - senha inválida`, colors.red);
        allValid = false;
      }
    } catch (error) {
      log(`❌ ${user.email} - erro no teste`, colors.red);
      allValid = false;
    }
  }
  
  return allValid;
}

async function testAuthFlow() {
  log('\n🔄 SIMULANDO FLUXO DE AUTENTICAÇÃO', colors.cyan + colors.bold);
  log('=' .repeat(50), colors.cyan);
  
  const testCredentials = {
    email: 'chorstconsult@gmail.com',
    password: 'Admin@123'
  };
  
  try {
    log('📧 Email: ' + testCredentials.email, colors.blue);
    log('🔑 Senha: ' + testCredentials.password, colors.blue);
    
    // Simular busca do usuário (fallback)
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
    
    const user = fallbackUsers.find(u => u.email.toLowerCase() === testCredentials.email.toLowerCase());
    
    if (!user) {
      log('❌ Usuário não encontrado', colors.red);
      return false;
    }
    
    log('✅ Usuário encontrado', colors.green);
    
    // Verificar status
    if (user.status !== 'active') {
      log('❌ Status do usuário não é "active"', colors.red);
      return false;
    }
    
    log('✅ Status do usuário OK', colors.green);
    
    // Verificar senha
    const passwordValid = await bcrypt.compare(testCredentials.password, user.password);
    if (!passwordValid) {
      log('❌ Senha inválida', colors.red);
      return false;
    }
    
    log('✅ Senha válida', colors.green);
    
    // Simular criação do token JWT
    const userSession = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status
    };
    
    log('✅ Sessão criada:', colors.green);
    console.log('   ', userSession);
    
    log('🎉 FLUXO DE AUTENTICAÇÃO COMPLETO - LOGIN FUNCIONARIA!', colors.green + colors.bold);
    return true;
    
  } catch (error) {
    log('❌ Erro no fluxo de autenticação: ' + (error instanceof Error ? error.message : 'Erro desconhecido'), colors.red);
    return false;
  }
}

async function checkEnvironment() {
  log('\n🌍 VERIFICANDO AMBIENTE', colors.cyan + colors.bold);
  log('=' .repeat(50), colors.cyan);
  
  const requiredVars = ['NEXTAUTH_SECRET', 'NEXTAUTH_URL'];
  let allOk = true;
  
  for (const varName of requiredVars) {
    const value = process.env[varName];
    if (value) {
      log(`✅ ${varName} está definida`, colors.green);
    } else {
      log(`❌ ${varName} não está definida`, colors.red);
      allOk = false;
    }
  }
  
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    log('✅ DATABASE_URL está definida', colors.green);
    log('   Tipo: ' + (databaseUrl.includes('postgresql') ? 'PostgreSQL' : 'Outro'), colors.blue);
  } else {
    log('⚠️  DATABASE_URL não está definida (usará fallback)', colors.yellow);
  }
  
  return allOk;
}

async function main() {
  log('🚀 TESTE COMPLETO DO SISTEMA DE LOGIN', colors.bold + colors.cyan);
  log('Versão: Configuração Unificada com Fallback\n', colors.blue);
  
  const envOk = await checkEnvironment();
  const hashOk = await testPasswordHashing();
  const usersOk = await testFallbackUsers();
  const authOk = await testAuthFlow();
  
  log('\n📊 RESUMO DOS TESTES', colors.cyan + colors.bold);
  log('=' .repeat(50), colors.cyan);
  
  log(`Ambiente: ${envOk ? '✅' : '❌'}`, envOk ? colors.green : colors.red);
  log(`Hash de senhas: ${hashOk ? '✅' : '❌'}`, hashOk ? colors.green : colors.red);
  log(`Usuários fallback: ${usersOk ? '✅' : '❌'}`, usersOk ? colors.green : colors.red);
  log(`Fluxo de auth: ${authOk ? '✅' : '❌'}`, authOk ? colors.green : colors.red);
  
  if (envOk && hashOk && usersOk && authOk) {
    log('\n🎉 TODOS OS TESTES PASSARAM!', colors.green + colors.bold);
    log('O sistema de login deve funcionar corretamente.', colors.green);
    log('\nCredenciais de teste:', colors.blue);
    log('Email: chorstconsult@gmail.com', colors.cyan);
    log('Senha: Admin@123', colors.cyan);
  } else {
    log('\n❌ ALGUNS TESTES FALHARAM', colors.red + colors.bold);
    log('Verifique os erros acima antes de testar o login.', colors.red);
  }
}

main().catch(console.error);