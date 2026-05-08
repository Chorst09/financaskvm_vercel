/**
 * Script completo para diagnosticar e corrigir problemas de login
 * Versão: 2.0 - Revisão completa do sistema de autenticação
 */

import { prisma } from '../src/lib/prisma';
import bcrypt from 'bcryptjs';
import { queryD1One, queryD1All, executeD1, testD1Connection } from '../src/lib/d1-client';

// Cores para output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bold: '\x1b[1m'
};

function log(message: string, color: string = colors.white) {
  console.log(`${color}${message}${colors.reset}`);
}

function logSection(title: string) {
  console.log('\n' + '='.repeat(60));
  log(`${colors.bold}${title}`, colors.cyan);
  console.log('='.repeat(60));
}

function logSuccess(message: string) {
  log(`✅ ${message}`, colors.green);
}

function logError(message: string) {
  log(`❌ ${message}`, colors.red);
}

function logWarning(message: string) {
  log(`⚠️  ${message}`, colors.yellow);
}

function logInfo(message: string) {
  log(`ℹ️  ${message}`, colors.blue);
}

async function checkEnvironmentVariables() {
  logSection('1. VERIFICAÇÃO DE VARIÁVEIS DE AMBIENTE');
  
  const requiredVars = [
    'DATABASE_URL',
    'NEXTAUTH_URL',
    'NEXTAUTH_SECRET'
  ];

  const optionalVars = [
    'CLOUDFLARE_ACCOUNT_ID',
    'CLOUDFLARE_D1_DATABASE_ID',
    'CLOUDFLARE_D1_API_TOKEN',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET'
  ];

  let hasErrors = false;

  // Verificar variáveis obrigatórias
  for (const varName of requiredVars) {
    const value = process.env[varName];
    if (!value) {
      logError(`${varName} não está definida`);
      hasErrors = true;
    } else {
      logSuccess(`${varName} está definida`);
      if (varName === 'NEXTAUTH_SECRET' && value === 'temporary-secret-please-change') {
        logWarning('NEXTAUTH_SECRET está usando valor temporário - recomenda-se alterar');
      }
    }
  }

  // Verificar variáveis opcionais
  logInfo('Variáveis opcionais:');
  for (const varName of optionalVars) {
    const value = process.env[varName];
    if (value) {
      logSuccess(`${varName} está definida`);
    } else {
      logWarning(`${varName} não está definida (opcional)`);
    }
  }

  return !hasErrors;
}

async function checkDatabaseConnections() {
  logSection('2. VERIFICAÇÃO DE CONEXÕES COM BANCO DE DADOS');
  
  let postgresOk = false;
  let d1Ok = false;

  // Testar PostgreSQL
  try {
    await prisma.$connect();
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    logSuccess('Conexão PostgreSQL funcionando');
    postgresOk = true;
  } catch (error) {
    logError(`Erro na conexão PostgreSQL: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }

  // Testar Cloudflare D1
  try {
    const d1Connected = await testD1Connection();
    if (d1Connected) {
      logSuccess('Conexão Cloudflare D1 funcionando');
      d1Ok = true;
    } else {
      logWarning('Cloudflare D1 não está configurado ou não está funcionando');
    }
  } catch (error) {
    logWarning(`Erro ao testar D1: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }

  return { postgresOk, d1Ok };
}

async function checkUserAccounts() {
  logSection('3. VERIFICAÇÃO DE CONTAS DE USUÁRIO');
  
  const testEmails = [
    'chorstconsult@gmail.com',
    'admin@financaszen.com.br',
    'test@test.com'
  ];

  for (const email of testEmails) {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          licenseStatus: true,
          password: true,
          createdAt: true
        }
      });

      if (user) {
        logSuccess(`Usuário encontrado: ${email}`);
        logInfo(`  Nome: ${user.name}`);
        logInfo(`  Role: ${user.role}`);
        logInfo(`  Status: ${user.status}`);
        logInfo(`  Licença: ${user.licenseStatus}`);
        logInfo(`  Tem senha: ${user.password ? 'Sim' : 'Não'}`);
        
        // Verificar problemas comuns
        if (user.status === 'pending') {
          logWarning(`  Status "pending" pode impedir login`);
        }
        if (user.status === 'suspended') {
          logWarning(`  Status "suspended" impede login`);
        }
        if (!user.password) {
          logWarning(`  Usuário sem senha definida`);
        }
      } else {
        logWarning(`Usuário não encontrado: ${email}`);
      }
    } catch (error) {
      logError(`Erro ao verificar usuário ${email}: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  }
}

async function testPasswordHashing() {
  logSection('4. TESTE DE HASH DE SENHAS');
  
  const testPassword = 'Admin@123';
  const testEmail = 'chorstconsult@gmail.com';
  
  try {
    // Gerar novo hash
    const newHash = await bcrypt.hash(testPassword, 10);
    logSuccess('Hash de senha gerado com sucesso');
    
    // Testar verificação
    const isValid = await bcrypt.compare(testPassword, newHash);
    if (isValid) {
      logSuccess('Verificação de senha funcionando');
    } else {
      logError('Falha na verificação de senha');
    }
    
    // Verificar usuário específico
    const user = await prisma.user.findUnique({
      where: { email: testEmail }
    });
    
    if (user && user.password) {
      const currentPasswordValid = await bcrypt.compare(testPassword, user.password);
      if (currentPasswordValid) {
        logSuccess(`Senha atual do usuário ${testEmail} está correta`);
      } else {
        logWarning(`Senha atual do usuário ${testEmail} não confere - será atualizada`);
        
        // Atualizar senha
        await prisma.user.update({
          where: { email: testEmail },
          data: { password: newHash }
        });
        
        logSuccess('Senha atualizada com sucesso');
      }
    }
    
  } catch (error) {
    logError(`Erro no teste de hash: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}

async function fixCommonIssues() {
  logSection('5. CORREÇÃO DE PROBLEMAS COMUNS');
  
  try {
    // Corrigir status de usuários
    const pendingUsers = await prisma.user.findMany({
      where: {
        OR: [
          { status: 'pending' },
          { status: 'suspended' }
        ]
      }
    });
    
    if (pendingUsers.length > 0) {
      logInfo(`Encontrados ${pendingUsers.length} usuários com status problemático`);
      
      for (const user of pendingUsers) {
        await prisma.user.update({
          where: { id: user.id },
          data: { status: 'active' }
        });
        logSuccess(`Status do usuário ${user.email} corrigido para "active"`);
      }
    } else {
      logSuccess('Nenhum usuário com status problemático encontrado');
    }
    
    // Corrigir licenças expiradas
    const expiredLicenses = await prisma.user.findMany({
      where: {
        licenseStatus: 'expired'
      }
    });
    
    if (expiredLicenses.length > 0) {
      logInfo(`Encontrados ${expiredLicenses.length} usuários com licença expirada`);
      
      for (const user of expiredLicenses) {
        await prisma.user.update({
          where: { id: user.id },
          data: { licenseStatus: 'active' }
        });
        logSuccess(`Licença do usuário ${user.email} reativada`);
      }
    } else {
      logSuccess('Nenhuma licença expirada encontrada');
    }
    
    // Garantir que admin principal existe
    const adminEmail = 'chorstconsult@gmail.com';
    const adminUser = await prisma.user.findUnique({
      where: { email: adminEmail }
    });
    
    if (!adminUser) {
      logWarning('Usuário admin principal não encontrado - criando...');
      
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
      
      await prisma.user.create({
        data: {
          email: adminEmail,
          name: 'Carlos Horst',
          password: hashedPassword,
          role: 'admin',
          status: 'active',
          licenseStatus: 'active'
        }
      });
      
      logSuccess('Usuário admin principal criado');
    } else {
      // Garantir que é admin
      if (adminUser.role !== 'admin') {
        await prisma.user.update({
          where: { email: adminEmail },
          data: { role: 'admin' }
        });
        logSuccess('Role do admin principal corrigida');
      }
    }
    
  } catch (error) {
    logError(`Erro ao corrigir problemas: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}

async function testAuthFlow() {
  logSection('6. TESTE DO FLUXO DE AUTENTICAÇÃO');
  
  const testEmail = 'chorstconsult@gmail.com';
  const testPassword = 'Admin@123';
  
  try {
    // Simular processo de login
    logInfo('Simulando processo de login...');
    
    // 1. Buscar usuário
    const user = await prisma.user.findUnique({
      where: { email: testEmail }
    });
    
    if (!user) {
      logError('Usuário não encontrado');
      return false;
    }
    
    logSuccess('Usuário encontrado');
    
    // 2. Verificar status
    if (user.status === 'pending') {
      logError('Status "pending" impediria login');
      return false;
    }
    
    if (user.status === 'suspended') {
      logError('Status "suspended" impediria login');
      return false;
    }
    
    logSuccess('Status do usuário OK');
    
    // 3. Verificar senha
    if (!user.password) {
      logError('Usuário sem senha');
      return false;
    }
    
    const passwordValid = await bcrypt.compare(testPassword, user.password);
    if (!passwordValid) {
      logError('Senha inválida');
      return false;
    }
    
    logSuccess('Senha válida');
    
    // 4. Verificar licença
    if (user.licenseStatus === 'expired') {
      logWarning('Licença expirada (mas login ainda funcionaria)');
    } else {
      logSuccess('Licença ativa');
    }
    
    logSuccess('🎉 Fluxo de autenticação completo - LOGIN FUNCIONARIA!');
    return true;
    
  } catch (error) {
    logError(`Erro no teste de autenticação: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    return false;
  }
}

async function generateReport() {
  logSection('7. RELATÓRIO FINAL');
  
  try {
    // Estatísticas gerais
    const totalUsers = await prisma.user.count();
    const activeUsers = await prisma.user.count({
      where: { status: 'active' }
    });
    const adminUsers = await prisma.user.count({
      where: { role: 'admin' }
    });
    const usersWithPassword = await prisma.user.count({
      where: { password: { not: null } }
    });
    
    logInfo(`Total de usuários: ${totalUsers}`);
    logInfo(`Usuários ativos: ${activeUsers}`);
    logInfo(`Administradores: ${adminUsers}`);
    logInfo(`Usuários com senha: ${usersWithPassword}`);
    
    // Verificar configuração atual
    const databaseUrl = process.env.DATABASE_URL;
    const usePostgres = databaseUrl?.includes('postgresql');
    
    logInfo(`Banco de dados em uso: ${usePostgres ? 'PostgreSQL' : 'Cloudflare D1'}`);
    
    if (usePostgres) {
      logSuccess('Sistema configurado para PostgreSQL - recomendado para produção');
    } else {
      logWarning('Sistema configurado para D1 - verifique se as credenciais estão corretas');
    }
    
  } catch (error) {
    logError(`Erro ao gerar relatório: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
}

async function main() {
  log(`${colors.bold}${colors.magenta}🔧 DIAGNÓSTICO E CORREÇÃO COMPLETA DO SISTEMA DE LOGIN${colors.reset}`);
  log(`${colors.bold}Versão 2.0 - Revisão completa${colors.reset}\n`);
  
  try {
    // Executar todas as verificações
    const envOk = await checkEnvironmentVariables();
    const { postgresOk, d1Ok } = await checkDatabaseConnections();
    
    if (!envOk) {
      logError('Problemas críticos nas variáveis de ambiente - corrija antes de continuar');
      return;
    }
    
    if (!postgresOk && !d1Ok) {
      logError('Nenhuma conexão de banco de dados funcionando - verifique configurações');
      return;
    }
    
    await checkUserAccounts();
    await testPasswordHashing();
    await fixCommonIssues();
    
    const authWorking = await testAuthFlow();
    
    await generateReport();
    
    // Resumo final
    logSection('RESUMO FINAL');
    
    if (authWorking) {
      logSuccess('🎉 SISTEMA DE LOGIN FUNCIONANDO CORRETAMENTE!');
      logInfo('Você pode fazer login com:');
      logInfo('  Email: chorstconsult@gmail.com');
      logInfo('  Senha: Admin@123');
    } else {
      logError('❌ AINDA HÁ PROBLEMAS NO SISTEMA DE LOGIN');
      logWarning('Verifique os erros acima e execute o script novamente');
    }
    
  } catch (error) {
    logError(`Erro crítico: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar script
main().catch(console.error);