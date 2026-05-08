/**
 * Script para verificar se os dados estão em produção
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

async function checkProductionData() {
  log('\n🔍 VERIFICANDO DADOS EM PRODUÇÃO', colors.cyan + colors.bold);
  log('=' .repeat(60), colors.cyan);
  
  // Configurar Prisma para produção
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL || 'postgresql://Chorst:Double%40%402026@127.0.0.1:5432/financaszen?schema=public'
      }
    }
  });

  try {
    // Testar conexão
    log('\n📡 Testando conexão com banco de produção...', colors.blue);
    await prisma.$connect();
    log('✅ Conexão estabelecida', colors.green);

    // Verificar usuário admin
    log('\n👤 Verificando usuário admin...', colors.blue);
    const adminUser = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });

    if (!adminUser) {
      log('❌ Usuário admin não encontrado!', colors.red);
      log('💡 Precisa criar o usuário admin', colors.yellow);
      return false;
    }

    log(`✅ Usuário admin encontrado: ${adminUser.email}`, colors.green);
    log(`   ID: ${adminUser.id}`, colors.blue);
    log(`   Nome: ${adminUser.name}`, colors.blue);
    log(`   Role: ${adminUser.role}`, colors.blue);
    log(`   Status: ${adminUser.status}`, colors.blue);

    // Verificar dados do usuário
    log('\n📊 Verificando dados do usuário...', colors.blue);
    
    const [
      transactionsCount,
      bankAccountsCount,
      creditCardsCount,
      categoriesCount,
      vehiclesCount,
      investmentsCount
    ] = await Promise.all([
      prisma.transaction.count({ where: { userId: adminUser.id } }),
      prisma.bankAccount.count({ where: { userId: adminUser.id } }),
      prisma.creditCard.count({ where: { userId: adminUser.id } }),
      prisma.category.count({ where: { userId: adminUser.id } }),
      prisma.vehicle.count({ where: { userId: adminUser.id } }),
      prisma.investment.count({ where: { userId: adminUser.id } })
    ]);

    log(`   Transações: ${transactionsCount}`, colors.blue);
    log(`   Contas Bancárias: ${bankAccountsCount}`, colors.blue);
    log(`   Cartões de Crédito: ${creditCardsCount}`, colors.blue);
    log(`   Categorias: ${categoriesCount}`, colors.blue);
    log(`   Veículos: ${vehiclesCount}`, colors.blue);
    log(`   Investimentos: ${investmentsCount}`, colors.blue);

    // Verificar se há dados suficientes
    const totalRecords = transactionsCount + bankAccountsCount + creditCardsCount + categoriesCount;
    
    if (totalRecords === 0) {
      log('\n⚠️  NENHUM DADO ENCONTRADO!', colors.yellow + colors.bold);
      log('💡 Os dados precisam ser restaurados', colors.yellow);
      return false;
    } else if (totalRecords < 10) {
      log('\n⚠️  POUCOS DADOS ENCONTRADOS', colors.yellow + colors.bold);
      log('💡 Pode ser necessário restaurar backup completo', colors.yellow);
      return false;
    } else {
      log('\n✅ DADOS ENCONTRADOS EM PRODUÇÃO!', colors.green + colors.bold);
      log(`📈 Total de registros: ${totalRecords}`, colors.green);
      return true;
    }

  } catch (error) {
    log('\n❌ ERRO AO VERIFICAR DADOS', colors.red + colors.bold);
    log(`Detalhes: ${error instanceof Error ? error.message : 'Erro desconhecido'}`, colors.red);
    
    if (error instanceof Error && error.message.includes('does not exist')) {
      log('\n💡 POSSÍVEL SOLUÇÃO:', colors.yellow);
      log('   1. O banco "financaszen" não existe', colors.yellow);
      log('   2. Precisa criar o banco e restaurar os dados', colors.yellow);
      log('   3. Ou o usuário/senha está incorreto', colors.yellow);
    }
    
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  log('🚀 VERIFICAÇÃO DE DADOS EM PRODUÇÃO', colors.bold + colors.cyan);
  
  const hasData = await checkProductionData();
  
  log('\n📋 RESUMO:', colors.cyan + colors.bold);
  log('=' .repeat(60), colors.cyan);
  
  if (hasData) {
    log('✅ DADOS ESTÃO EM PRODUÇÃO', colors.green + colors.bold);
    log('   O login deve funcionar normalmente', colors.green);
  } else {
    log('❌ DADOS NÃO ESTÃO EM PRODUÇÃO', colors.red + colors.bold);
    log('   Precisa restaurar o backup antes do login funcionar', colors.red);
    log('\n🔧 PRÓXIMOS PASSOS:', colors.yellow);
    log('   1. Restaurar backup dos dados', colors.yellow);
    log('   2. Criar usuário admin se necessário', colors.yellow);
    log('   3. Testar login novamente', colors.yellow);
  }
}

main().catch(console.error);