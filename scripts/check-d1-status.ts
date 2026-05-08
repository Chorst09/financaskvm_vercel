#!/usr/bin/env tsx

/**
 * Script para verificar status do Cloudflare D1
 * Verifica: conexão, tabelas, registros
 * 
 * Uso:
 * npx tsx SCRIPTS/check-d1-status.ts
 */

import fetch from 'node-fetch';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

function log(message: string, color: keyof typeof colors = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function section(title: string) {
  console.log('\n');
  log(`${'='.repeat(70)}`, 'blue');
  log(`  ${title}`, 'blue');
  log(`${'='.repeat(70)}`, 'blue');
}

async function queryD1(sql: string, params?: any[]) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID;
  const apiToken = process.env.CLOUDFLARE_D1_API_TOKEN;

  if (!accountId || !databaseId || !apiToken) {
    throw new Error('D1 credentials not configured');
  }

  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/query`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sql,
        params: params || [],
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.errors?.[0]?.message || 'Query failed');
  }

  return data.result?.[0]?.results || [];
}

async function main() {
  section('Verificação Cloudflare D1');

  // Verificar credenciais
  log('\n🔐 Verificando credenciais...', 'yellow');
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID;
  const apiToken = process.env.CLOUDFLARE_D1_API_TOKEN;

  if (!accountId || !databaseId || !apiToken) {
    log('❌ Credenciais não configuradas', 'red');
    log('   Defina: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_D1_DATABASE_ID, CLOUDFLARE_D1_API_TOKEN', 'red');
    process.exit(1);
  }

  log('✅ Credenciais encontradas', 'green');
  log(`   Account ID: ${accountId.substring(0, 10)}...`, 'cyan');
  log(`   Database ID: ${databaseId.substring(0, 10)}...`, 'cyan');

  // Testar conexão
  log('\n🔗 Testando conexão...', 'yellow');
  try {
    const result = await queryD1('SELECT 1 as test;');
    log('✅ Conexão funcionando', 'green');
  } catch (error) {
    log(`❌ Erro na conexão: ${error.message}`, 'red');
    process.exit(1);
  }

  // Listar tabelas
  log('\n📋 Listando tabelas...', 'yellow');
  try {
    const tables = await queryD1(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
    );

    if (tables.length === 0) {
      log('⚠️  Nenhuma tabela encontrada', 'yellow');
      log('   Você precisa criar as tabelas no D1', 'yellow');
    } else {
      log(`✅ ${tables.length} tabelas encontradas:`, 'green');
      tables.forEach((table: any) => {
        log(`   • ${table.name}`, 'cyan');
      });
    }

    // Contar registros em cada tabela
    log('\n📊 Contando registros...', 'yellow');
    for (const table of tables) {
      try {
        const count = await queryD1(`SELECT COUNT(*) as count FROM ${table.name};`);
        const recordCount = count[0]?.count || 0;
        log(`   ${table.name}: ${recordCount} registros`, 'cyan');
      } catch (error) {
        log(`   ${table.name}: erro ao contar`, 'red');
      }
    }
  } catch (error) {
    log(`❌ Erro ao listar tabelas: ${error.message}`, 'red');
    process.exit(1);
  }

  // Verificar schema
  log('\n🔍 Verificando schema...', 'yellow');
  try {
    const tables = await queryD1(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
    );

    for (const table of tables) {
      const schema = await queryD1(`PRAGMA table_info(${table.name});`);
      log(`\n   ${table.name}:`, 'cyan');
      schema.forEach((col: any) => {
        log(`     • ${col.name} (${col.type})`, 'reset');
      });
    }
  } catch (error) {
    log(`⚠️  Erro ao verificar schema: ${error.message}`, 'yellow');
  }

  section('Resumo');

  log('\n✅ Status do D1:', 'green');
  log('   • Conexão: OK', 'green');
  log('   • Credenciais: OK', 'green');

  const tables = await queryD1(
    "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
  );

  if (tables.length === 0) {
    log('   • Tabelas: ❌ Nenhuma tabela criada', 'red');
    log('\n📝 Próximos passos:', 'yellow');
    log('   1. Crie as tabelas usando Wrangler CLI:', 'reset');
    log('      wrangler d1 execute financas-zen --file=schema.sql --remote', 'cyan');
    log('   2. Ou use a rota API para criar tabelas', 'reset');
  } else {
    log(`   • Tabelas: ✅ ${tables.length} tabelas criadas`, 'green');
    log('\n📝 Próximos passos:', 'yellow');
    log('   1. Migre dados do PostgreSQL para D1', 'reset');
    log('   2. Adapte o código para usar D1', 'reset');
    log('   3. Teste todas as funcionalidades', 'reset');
  }

  log('\n');
}

main().catch((error) => {
  log(`\n❌ Erro: ${error.message}`, 'red');
  process.exit(1);
});
