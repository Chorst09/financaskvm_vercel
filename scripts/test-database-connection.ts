/**
 * Script para testar conectividade com o banco PostgreSQL
 * e configurar fallback para desenvolvimento local
 */

import { PrismaClient } from '@prisma/client';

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

async function testDatabaseConnection() {
  log('\n🔍 TESTANDO CONECTIVIDADE COM BANCO DE DADOS', colors.cyan + colors.bold);
  log('=' .repeat(60), colors.cyan);
  
  const prisma = new PrismaClient({
    log: ['error', 'warn'],
  });

  try {
    log('\n📡 Tentando conectar ao PostgreSQL...', colors.blue);
    
    // Teste de conexão básica
    await prisma.$connect();
    log('✅ Conexão estabelecida com sucesso!', colors.green);
    
    // Teste de query simples
    log('🔍 Testando query básica...', colors.blue);
    const result = await prisma.$queryRaw`SELECT 1 as test, NOW() as current_time`;
    log('✅ Query executada com sucesso!', colors.green);
    console.log('   Resultado:', result);
    
    // Verificar se tabela users existe
    log('👥 Verificando tabela de usuários...', colors.blue);
    try {
      const userCount = await prisma.user.count();
      log(`✅ Tabela users encontrada com ${userCount} usuários`, colors.green);
      
      // Verificar usuário admin
      const adminUser = await prisma.user.findFirst({
        where: {
          OR: [
            { email: 'chorstconsult@gmail.com' },
            { role: 'admin' }
          ]
        }
      });
      
      if (adminUser) {
        log(`✅ Usuário admin encontrado: ${adminUser.email}`, colors.green);
        log(`   Status: ${adminUser.status}`, colors.blue);
        log(`   Role: ${adminUser.role}`, colors.blue);
        log(`   Tem senha: ${adminUser.password ? 'Sim' : 'Não'}`, colors.blue);
      } else {
        log('⚠️  Nenhum usuário admin encontrado', colors.yellow);
      }
      
    } catch (error) {
      log('❌ Erro ao acessar tabela users', colors.red);
      console.error('   Detalhes:', error);
    }
    
    return true;
    
  } catch (error) {
    log('❌ Falha na conexão com o banco de dados', colors.red);
    console.error('Detalhes do erro:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('timeout')) {
        log('💡 Possível problema: Timeout de conexão', colors.yellow);
        log('   - Verifique se o servidor está online', colors.yellow);
        log('   - Verifique configurações de firewall', colors.yellow);
      } else if (error.message.includes('ENOTFOUND')) {
        log('💡 Possível problema: DNS não resolvido', colors.yellow);
        log('   - Verifique o endereço do servidor', colors.yellow);
      } else if (error.message.includes('authentication')) {
        log('💡 Possível problema: Credenciais inválidas', colors.yellow);
        log('   - Verifique usuário e senha', colors.yellow);
      } else if (error.message.includes('database') && error.message.includes('does not exist')) {
        log('💡 Possível problema: Database não existe', colors.yellow);
        log('   - Verifique se o database "financaszen" existe', colors.yellow);
      }
    }
    
    return false;
    
  } finally {
    await prisma.$disconnect();
  }
}

async function createLocalFallback() {
  log('\n🛠️  CONFIGURANDO FALLBACK PARA DESENVOLVIMENTO LOCAL', colors.cyan + colors.bold);
  log('=' .repeat(60), colors.cyan);
  
  // Aqui você poderia configurar SQLite local ou outro fallback
  log('💡 Para desenvolvimento local, considere:', colors.yellow);
  log('   1. Configurar PostgreSQL local', colors.yellow);
  log('   2. Usar Docker com PostgreSQL', colors.yellow);
  log('   3. Configurar túnel SSH para o servidor', colors.yellow);
  
  // Exemplo de configuração Docker
  log('\n🐳 Exemplo de configuração Docker:', colors.blue);
  console.log(`
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: financaszen
      POSTGRES_USER: Chorst
      POSTGRES_PASSWORD: "Double@@2026"
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
  `);
  
  log('\n🔧 Para usar Docker:', colors.blue);
  log('   1. Salve o conteúdo acima em docker-compose.yml', colors.blue);
  log('   2. Execute: docker-compose up -d', colors.blue);
  log('   3. Altere DATABASE_URL para: postgresql://Chorst:Double%40%402026@localhost:5432/financaszen', colors.blue);
}

async function suggestSolutions() {
  log('\n💡 SOLUÇÕES RECOMENDADAS', colors.cyan + colors.bold);
  log('=' .repeat(60), colors.cyan);
  
  log('\n🔧 Opções para resolver o problema:', colors.blue);
  log('1. Verificar se o servidor PostgreSQL está online', colors.yellow);
  log('2. Verificar configurações de firewall (porta 5432)', colors.yellow);
  log('3. Configurar túnel SSH se necessário', colors.yellow);
  log('4. Usar PostgreSQL local para desenvolvimento', colors.yellow);
  
  log('\n🌐 Comando para túnel SSH (se aplicável):', colors.blue);
  log('ssh -L 5432:localhost:5432 user@209.50.241.25', colors.cyan);
  
  log('\n📝 Variáveis de ambiente necessárias:', colors.blue);
  log('DATABASE_URL="postgresql://Chorst:Double%40%402026@209.50.241.25:5432/financaszen?schema=public"', colors.cyan);
  log('NEXTAUTH_SECRET="sua-chave-secreta-aqui"', colors.cyan);
  log('NEXTAUTH_URL="http://localhost:3000"', colors.cyan);
}

async function main() {
  log('🚀 DIAGNÓSTICO DE CONECTIVIDADE DO BANCO DE DADOS', colors.bold + colors.cyan);
  
  const connected = await testDatabaseConnection();
  
  if (!connected) {
    await createLocalFallback();
    await suggestSolutions();
    
    log('\n❌ RESUMO: Não foi possível conectar ao banco de dados', colors.red + colors.bold);
    log('   Configure um ambiente local ou resolva a conectividade', colors.red);
  } else {
    log('\n✅ RESUMO: Banco de dados acessível e funcionando!', colors.green + colors.bold);
    log('   O sistema de login deve funcionar corretamente', colors.green);
  }
}

main().catch(console.error);