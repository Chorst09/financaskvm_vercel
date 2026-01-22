#!/usr/bin/env npx tsx

/**
 * Script de análise completa para identificar problemas na restauração e sincronização
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();
const USER_EMAIL = 'chorstconsult@gmail.com';

interface BackupData {
  metadata?: any;
  stats?: any;
  bankAccounts?: any[];
  creditCards?: any[];
  vehicles?: any[];
  forecastItems?: any[];
  transactions?: any[];
  vehicleExpenses?: any[];
  customCategories?: any[];
  financialGoals?: any[];
  renovations?: any[];
  travels?: any[];
}

async function analyzeBackupStructure() {
  console.log('🔍 ANÁLISE 1: ESTRUTURA DO BACKUP\n');

  // Verificar arquivos de backup disponíveis
  const backupPaths = [
    'Backup/financas-zen-backup-2026-01-20.json',
    'public/Backup/backup-complete.json',
    'public/Backup/backup-full-2026-01-20T13-39-14.json'
  ];

  for (const backupPath of backupPaths) {
    if (fs.existsSync(backupPath)) {
      console.log(`📁 Analisando: ${backupPath}`);
      
      try {
        const content = fs.readFileSync(backupPath, 'utf8');
        const data: BackupData = JSON.parse(content);
        
        console.log('📊 Estrutura encontrada:');
        console.log(`   - Metadados: ${data.metadata ? 'SIM' : 'NÃO'}`);
        console.log(`   - Stats: ${data.stats ? 'SIM' : 'NÃO'}`);
        
        if (data.stats) {
          console.log('   📈 Estatísticas do backup:');
          Object.entries(data.stats).forEach(([key, value]) => {
            console.log(`      ${key}: ${value}`);
          });
        }

        // Verificar estrutura de dados
        const dataTypes = [
          'bankAccounts', 'creditCards', 'vehicles', 'forecastItems',
          'transactions', 'vehicleExpenses', 'customCategories',
          'financialGoals', 'renovations', 'travels'
        ];

        console.log('   📋 Dados disponíveis:');
        dataTypes.forEach(type => {
          const items = data[type as keyof BackupData];
          if (Array.isArray(items)) {
            console.log(`      ${type}: ${items.length} itens`);
            
            // Mostrar estrutura do primeiro item
            if (items.length > 0) {
              const firstItem = items[0];
              const keys = Object.keys(firstItem);
              console.log(`         Campos: ${keys.slice(0, 5).join(', ')}${keys.length > 5 ? '...' : ''}`);
            }
          } else {
            console.log(`      ${type}: NÃO ENCONTRADO`);
          }
        });

        console.log('\n');
        
      } catch (error) {
        console.error(`❌ Erro ao ler ${backupPath}:`, error);
      }
    } else {
      console.log(`❌ Arquivo não encontrado: ${backupPath}`);
    }
  }
}

async function analyzeDatabaseSchema() {
  console.log('🔍 ANÁLISE 2: SCHEMA DO BANCO DE DADOS\n');

  try {
    // Verificar tabelas existentes
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    ` as Array<{table_name: string}>;

    console.log('📋 Tabelas no banco:');
    tables.forEach(table => {
      console.log(`   - ${table.table_name}`);
    });

    console.log('\n');

    // Verificar usuário específico
    const user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (user) {
      console.log(`👤 Usuário encontrado: ${user.name} (${user.email})`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Status: ${user.status}`);
      console.log(`   Criado: ${user.createdAt}`);
    } else {
      console.log(`❌ Usuário ${USER_EMAIL} não encontrado`);
    }

    console.log('\n');

  } catch (error) {
    console.error('❌ Erro ao analisar schema:', error);
  }
}

async function analyzeCurrentData() {
  console.log('🔍 ANÁLISE 3: DADOS ATUAIS NO BANCO\n');

  try {
    const user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (!user) {
      console.log('❌ Usuário não encontrado para análise de dados');
      return;
    }

    // Contar dados por tabela
    const counts = await Promise.all([
      prisma.bankAccount.count({ where: { userId: user.id } }),
      prisma.creditCard.count({ where: { userId: user.id } }),
      prisma.vehicle.count({ where: { userId: user.id } }),
      prisma.forecastItem.count({ where: { userId: user.id } }),
      prisma.transaction.count({ where: { userId: user.id } }),
      prisma.vehicleExpense.count({ where: { userId: user.id } }),
      prisma.category.count({ where: { userId: user.id } }),
      prisma.financialGoal.count({ where: { userId: user.id } }),
      prisma.renovation.count({ where: { userId: user.id } }),
      prisma.travel.count({ where: { userId: user.id } })
    ]);

    const dataTypes = [
      'bankAccounts', 'creditCards', 'vehicles', 'forecastItems',
      'transactions', 'vehicleExpenses', 'categories', 'financialGoals',
      'renovations', 'travels'
    ];

    console.log('📊 Dados atuais no banco:');
    dataTypes.forEach((type, index) => {
      console.log(`   ${type}: ${counts[index]} itens`);
    });

    const total = counts.reduce((sum, count) => sum + count, 0);
    console.log(`   📊 Total: ${total} itens`);

    console.log('\n');

    // Verificar alguns dados específicos
    if (counts[2] > 0) { // vehicles
      const vehicles = await prisma.vehicle.findMany({
        where: { userId: user.id },
        take: 3
      });
      
      console.log('🚗 Veículos encontrados:');
      vehicles.forEach(vehicle => {
        console.log(`   - ${vehicle.name}: ${vehicle.brand} ${vehicle.model} (${vehicle.year})`);
      });
      console.log('');
    }

    if (counts[3] > 0) { // forecastItems
      const forecasts = await prisma.forecastItem.findMany({
        where: { userId: user.id },
        take: 5,
        orderBy: { createdAt: 'desc' }
      });
      
      console.log('📊 Previsões recentes:');
      forecasts.forEach(forecast => {
        console.log(`   - ${forecast.description}: R$ ${forecast.amount} (${forecast.type})`);
      });
      console.log('');
    }

  } catch (error) {
    console.error('❌ Erro ao analisar dados atuais:', error);
  }
}

async function analyzeImportScripts() {
  console.log('🔍 ANÁLISE 4: SCRIPTS DE IMPORTAÇÃO\n');

  const scriptPaths = [
    'scripts/restore-full-backup.ts',
    'scripts/restore-user-backup.ts',
    'scripts/import-backup.ts',
    'src/app/api/import/route.ts'
  ];

  for (const scriptPath of scriptPaths) {
    if (fs.existsSync(scriptPath)) {
      console.log(`📄 Analisando: ${scriptPath}`);
      
      try {
        const content = fs.readFileSync(scriptPath, 'utf8');
        
        // Verificar se o script trata os campos corretos
        const hasUserIdMapping = content.includes('userId') || content.includes('user.id');
        const hasErrorHandling = content.includes('try') && content.includes('catch');
        const hasTransactionSupport = content.includes('transaction') || content.includes('$transaction');
        const hasValidation = content.includes('validate') || content.includes('schema');
        
        console.log(`   ✅ Mapeamento de userId: ${hasUserIdMapping ? 'SIM' : 'NÃO'}`);
        console.log(`   ✅ Tratamento de erros: ${hasErrorHandling ? 'SIM' : 'NÃO'}`);
        console.log(`   ✅ Suporte a transações: ${hasTransactionSupport ? 'SIM' : 'NÃO'}`);
        console.log(`   ✅ Validação de dados: ${hasValidation ? 'SIM' : 'NÃO'}`);
        
      } catch (error) {
        console.error(`❌ Erro ao ler ${scriptPath}:`, error);
      }
      
      console.log('');
    } else {
      console.log(`❌ Script não encontrado: ${scriptPath}`);
    }
  }
}

async function identifyProblems() {
  console.log('🔍 ANÁLISE 5: IDENTIFICAÇÃO DE PROBLEMAS\n');

  const problems: string[] = [];
  const solutions: string[] = [];

  try {
    // Problema 1: Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (!user) {
      problems.push('Usuário chorstconsult@gmail.com não existe no banco');
      solutions.push('Criar o usuário antes de importar os dados');
    }

    // Problema 2: Verificar estrutura do backup
    const backupPath = 'Backup/financas-zen-backup-2026-01-20.json';
    if (fs.existsSync(backupPath)) {
      const backupContent = fs.readFileSync(backupPath, 'utf8');
      const backupData: BackupData = JSON.parse(backupContent);
      
      if (!backupData.metadata) {
        problems.push('Backup não possui metadados de usuário');
        solutions.push('Adicionar metadados com userId correto no backup');
      }

      if (backupData.bankAccounts && backupData.bankAccounts.length > 0) {
        const firstAccount = backupData.bankAccounts[0];
        if (firstAccount.familyId && !firstAccount.userId) {
          problems.push('Backup usa familyId em vez de userId');
          solutions.push('Mapear familyId para userId durante importação');
        }
      }
    }

    // Problema 3: Verificar campos incompatíveis
    const schemaFields = {
      vehicles: ['licensePlate', 'plate'], // Schema usa licensePlate, backup pode usar plate
      forecastItems: ['date', 'dueDate'], // Verificar campos de data
    };

    // Problema 4: Verificar se há dados órfãos
    if (user) {
      const orphanedData = await Promise.all([
        prisma.forecastItem.count({ where: { userId: { not: user.id } } }),
        prisma.vehicleExpense.count({ where: { userId: { not: user.id } } })
      ]);

      if (orphanedData.some(count => count > 0)) {
        problems.push('Existem dados órfãos no banco (sem userId correto)');
        solutions.push('Limpar dados órfãos ou reassociar ao usuário correto');
      }
    }

    // Problema 5: Verificar API de importação
    const apiPath = 'src/app/api/import/route.ts';
    if (fs.existsSync(apiPath)) {
      const apiContent = fs.readFileSync(apiPath, 'utf8');
      if (!apiContent.includes('chorstconsult@gmail.com')) {
        problems.push('API de importação não está configurada para o usuário correto');
        solutions.push('Configurar API para usar chorstconsult@gmail.com');
      }
    }

    // Exibir problemas encontrados
    if (problems.length > 0) {
      console.log('❌ PROBLEMAS IDENTIFICADOS:');
      problems.forEach((problem, index) => {
        console.log(`   ${index + 1}. ${problem}`);
      });
      
      console.log('\n💡 SOLUÇÕES SUGERIDAS:');
      solutions.forEach((solution, index) => {
        console.log(`   ${index + 1}. ${solution}`);
      });
    } else {
      console.log('✅ Nenhum problema óbvio identificado');
    }

  } catch (error) {
    console.error('❌ Erro na identificação de problemas:', error);
  }
}

async function generateFixScript() {
  console.log('\n🔧 GERANDO SCRIPT DE CORREÇÃO\n');

  const fixScript = `#!/usr/bin/env npx tsx

/**
 * Script de correção automática gerado pela análise
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();
const USER_EMAIL = 'chorstconsult@gmail.com';

async function fixProblems() {
  console.log('🔧 Iniciando correções...');

  try {
    // 1. Garantir que o usuário existe
    let user = await prisma.user.findUnique({
      where: { email: USER_EMAIL }
    });

    if (!user) {
      console.log('👤 Criando usuário...');
      user = await prisma.user.create({
        data: {
          email: USER_EMAIL,
          name: 'Carlos Horst',
          role: 'admin',
          status: 'active',
          licenseStatus: 'active'
        }
      });
      console.log('✅ Usuário criado');
    }

    // 2. Limpar dados órfãos
    console.log('🧹 Limpando dados órfãos...');
    await prisma.forecastItem.deleteMany({
      where: { userId: { not: user.id } }
    });
    await prisma.vehicleExpense.deleteMany({
      where: { userId: { not: user.id } }
    });
    console.log('✅ Dados órfãos removidos');

    // 3. Importar backup corrigido
    console.log('📥 Importando backup...');
    const backupPath = 'Backup/financas-zen-backup-2026-01-20.json';
    
    if (fs.existsSync(backupPath)) {
      const backupContent = fs.readFileSync(backupPath, 'utf8');
      const backupData = JSON.parse(backupContent);
      
      // Importar veículos
      if (backupData.vehicles) {
        for (const vehicleData of backupData.vehicles) {
          await prisma.vehicle.upsert({
            where: { 
              userId_licensePlate: { 
                userId: user.id, 
                licensePlate: vehicleData.licensePlate || vehicleData.plate || 'SEM-PLACA'
              }
            },
            update: {},
            create: {
              userId: user.id,
              name: vehicleData.name,
              brand: vehicleData.brand,
              model: vehicleData.model,
              year: vehicleData.year,
              licensePlate: vehicleData.licensePlate || vehicleData.plate || 'SEM-PLACA',
              color: vehicleData.color
            }
          });
        }
        console.log(\`✅ \${backupData.vehicles.length} veículos importados\`);
      }

      // Importar previsões
      if (backupData.forecastItems) {
        for (const forecastData of backupData.forecastItems) {
          await prisma.forecastItem.create({
            data: {
              userId: user.id,
              description: forecastData.description,
              amount: forecastData.amount,
              type: forecastData.type,
              category: forecastData.category,
              date: new Date(forecastData.date),
              dueDate: forecastData.dueDate ? new Date(forecastData.dueDate) : null
            }
          });
        }
        console.log(\`✅ \${backupData.forecastItems.length} previsões importadas\`);
      }

      console.log('✅ Importação concluída');
    }

    console.log('🎉 Todas as correções aplicadas com sucesso!');

  } catch (error) {
    console.error('❌ Erro nas correções:', error);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  fixProblems();
}
`;

  fs.writeFileSync('scripts/fix-backup-problems.ts', fixScript);
  console.log('📄 Script de correção salvo em: scripts/fix-backup-problems.ts');
}

async function main() {
  console.log('🔍 ANÁLISE COMPLETA DO SISTEMA DE BACKUP E SINCRONIZAÇÃO\n');
  console.log('=' .repeat(80));
  console.log('');

  await analyzeBackupStructure();
  await analyzeDatabaseSchema();
  await analyzeCurrentData();
  await analyzeImportScripts();
  await identifyProblems();
  await generateFixScript();

  console.log('\n' + '='.repeat(80));
  console.log('🎯 ANÁLISE CONCLUÍDA');
  console.log('');
  console.log('📋 PRÓXIMOS PASSOS:');
  console.log('1. Revisar os problemas identificados acima');
  console.log('2. Executar o script de correção: npx tsx scripts/fix-backup-problems.ts');
  console.log('3. Testar a importação novamente');
  console.log('4. Verificar se os dados aparecem no frontend');
}

// Executar se chamado diretamente
if (require.main === module) {
  main()
    .catch((error) => {
      console.error('❌ Erro na análise:', error);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

export { main as analyzeBackupAndDatabase };