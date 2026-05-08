#!/usr/bin/env node
/**
 * Script para fazer backup do Cloudflare D1 e restaurar no PostgreSQL
 */

const https = require('https');
const fs = require('fs');

const CLOUDFLARE_ACCOUNT_ID = '9359b3ca25a0035c211a8cbf3f76b851';
const CLOUDFLARE_D1_DATABASE_ID = '1505c883-afa9-4c29-a00f-f9760e80b6ce';
const CLOUDFLARE_D1_API_TOKEN = 'W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK';

// Tabelas para exportar
const TABLES = [
  'users',
  'categories',
  'bank_accounts',
  'credit_cards',
  'transactions',
  'forecast_items',
  'investments',
  'vehicles',
  'vehicle_expenses',
  'scheduled_maintenances',
  'travels',
  'simulated_routes',
  'renovations',
  'renovation_expenses',
  'materials',
  'suppliers',
  'financial_goals',
  'financial_goal_contributions',
  'financial_plans',
  'financial_plan_budgets',
  'family_financial_plannings',
  'cash_flow_projections',
  'families',
  'family_members',
  'family_invitations',
  'shared_accesses',
  'licenses',
  'license_plans',
  'app_settings'
];

async function queryD1(sql) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ sql });
    
    const options = {
      hostname: 'api.cloudflare.com',
      port: 443,
      path: `/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/d1/database/${CLOUDFLARE_D1_DATABASE_ID}/query`,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CLOUDFLARE_D1_API_TOKEN}`,
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(body);
          if (result.success) {
            resolve(result.result[0]);
          } else {
            reject(new Error(JSON.stringify(result.errors)));
          }
        } catch (error) {
          reject(error);
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function exportTable(tableName) {
  console.log(`Exportando ${tableName}...`);
  
  try {
    const result = await queryD1(`SELECT * FROM ${tableName}`);
    console.log(`  ✓ ${result.results.length} registros encontrados`);
    return {
      table: tableName,
      data: result.results
    };
  } catch (error) {
    console.error(`  ✗ Erro ao exportar ${tableName}:`, error.message);
    return {
      table: tableName,
      data: [],
      error: error.message
    };
  }
}

async function main() {
  console.log('═══════════════════════════════════════════════════');
  console.log('  BACKUP CLOUDFLARE D1 → PostgreSQL');
  console.log('═══════════════════════════════════════════════════\n');

  const backup = {
    timestamp: new Date().toISOString(),
    source: 'Cloudflare D1',
    database_id: CLOUDFLARE_D1_DATABASE_ID,
    tables: []
  };

  // Exportar todas as tabelas
  for (const table of TABLES) {
    const tableData = await exportTable(table);
    backup.tables.push(tableData);
  }

  // Salvar backup
  const filename = `backup-d1-${Date.now()}.json`;
  fs.writeFileSync(filename, JSON.stringify(backup, null, 2));

  console.log('\n═══════════════════════════════════════════════════');
  console.log(`✅ Backup salvo em: ${filename}`);
  console.log('═══════════════════════════════════════════════════\n');

  // Resumo
  console.log('RESUMO:');
  backup.tables.forEach(t => {
    const status = t.error ? '✗' : '✓';
    const count = t.data.length;
    console.log(`  ${status} ${t.table}: ${count} registros`);
  });

  console.log(`\nTotal de registros: ${backup.tables.reduce((sum, t) => sum + t.data.length, 0)}`);
  
  return filename;
}

main().catch(console.error);
