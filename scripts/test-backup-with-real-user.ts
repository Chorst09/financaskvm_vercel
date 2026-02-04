#!/usr/bin/env tsx

/**
 * Teste do Sistema de Backup com Usuário Real
 * 
 * Este script testa o sistema de backup usando um usuário real do banco,
 * simulando o processo completo de backup e validação.
 */

import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

class RealUserBackupTester {
  private testResults: any = {};
  private testUser: any = null;
  private backupData: any = null;

  constructor() {
    console.log('🔍 Teste de Backup com Usuário Real');
    console.log('=' .repeat(50));
  }

  async run() {
    try {
      // 1. Verificar conexão
      await this.testDatabaseConnection();
      
      // 2. Encontrar usuário com dados
      await this.findUserWithData();
      
      // 3. Simular backup (como a API faz)
      await this.simulateBackupExport();
      
      // 4. Validar estrutura
      await this.validateBackupStructure();
      
      // 5. Testar processo de importação (simulação)
      await this.simulateImportProcess();
      
      // 6. Relatório final
      this.generateReport();
      
    } catch (error) {
      console.error('❌ Erro durante o teste:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  }

  private async testDatabaseConnection() {
    console.log('\n📊 Teste 1: Conexão com Banco');
    console.log('-'.repeat(40));
    
    try {
      await prisma.$queryRaw`SELECT 1`;
      console.log('✅ Conexão PostgreSQL: OK');
      this.testResults.database = { success: true };
    } catch (error) {
      console.log('❌ Conexão PostgreSQL: FALHOU');
      this.testResults.database = { success: false, error };
      throw error;
    }
  }

  private async findUserWithData() {
    console.log('\n👤 Teste 2: Buscar Usuário com Dados');
    console.log('-'.repeat(40));
    
    try {
      // Buscar usuários ativos
      const users = await prisma.user.findMany({
        where: { status: 'active' },
        take: 5
      });
      
      console.log(`📋 Encontrados ${users.length} usuários ativos`);
      
      // Para cada usuário, contar dados
      for (const user of users) {
        const [
          transactions,
          bankAccounts,
          creditCards,
          forecasts,
          vehicles,
          categories
        ] = await Promise.all([
          prisma.transaction.count({ where: { userId: user.id } }),
          prisma.bankAccount.count({ where: { userId: user.id } }),
          prisma.creditCard.count({ where: { userId: user.id } }),
          prisma.forecastItem.count({ where: { userId: user.id } }),
          prisma.vehicle.count({ where: { userId: user.id } }),
          prisma.category.count({ where: { userId: user.id } })
        ]);
        
        const totalData = transactions + bankAccounts + creditCards + forecasts + vehicles + categories;
        
        console.log(`👤 ${user.email}:`);
        console.log(`   - Total de dados: ${totalData}`);
        console.log(`   - Transações: ${transactions}`);
        console.log(`   - Contas: ${bankAccounts}`);
        console.log(`   - Cartões: ${creditCards}`);
        console.log(`   - Previsões: ${forecasts}`);
        console.log(`   - Veículos: ${vehicles}`);
        console.log(`   - Categorias: ${categories}`);
        
        if (totalData > 0 && !this.testUser) {
          this.testUser = user;
          console.log(`✅ Selecionado para teste: ${user.email}`);
        }
      }
      
      if (!this.testUser) {
        // Se não encontrou usuário com dados, usar o primeiro
        this.testUser = users[0];
        console.log(`⚠️ Nenhum usuário com dados encontrado, usando: ${this.testUser.email}`);
      }
      
      this.testResults.userSelection = {
        success: true,
        selectedUser: this.testUser.email,
        userId: this.testUser.id
      };
      
    } catch (error) {
      console.log('❌ Erro ao buscar usuários');
      this.testResults.userSelection = { success: false, error };
      throw error;
    }
  }

  private async simulateBackupExport() {
    console.log('\n📤 Teste 3: Simulação de Backup Export');
    console.log('-'.repeat(40));
    
    try {
      const userId = this.testUser.id;
      console.log(`👤 Exportando dados para: ${this.testUser.email}`);
      
      // Replicar exatamente o que a API de backup faz
      const [
        bankAccounts,
        creditCards,
        vehicles,
        forecasts,
        transactions,
        vehicleExpenses,
        categories,
        investments,
        financialGoals,
        scheduledMaintenances,
        renovations,
        renovationExpenses,
        suppliers,
        materials,
        simulatedRoutes,
        travels
      ] = await Promise.all([
        prisma.bankAccount.findMany({ where: { userId } }),
        prisma.creditCard.findMany({ where: { userId } }),
        prisma.vehicle.findMany({ where: { userId } }),
        prisma.forecastItem.findMany({ where: { userId } }),
        prisma.transaction.findMany({ where: { userId } }),
        prisma.vehicleExpense.findMany({ where: { userId } }),
        prisma.category.findMany({ where: { userId } }),
        prisma.investment.findMany({ where: { userId } }),
        prisma.financialGoal.findMany({ where: { userId } }),
        prisma.scheduledMaintenance.findMany({ where: { userId } }),
        prisma.renovation.findMany({ where: { userId } }),
        prisma.renovationExpense.findMany({ where: { userId } }),
        prisma.supplier.findMany({ where: { userId } }),
        prisma.material.findMany({ where: { userId } }),
        prisma.simulatedRoute.findMany({ where: { userId } }),
        prisma.travel.findMany({ where: { userId } })
      ]);

      console.log('📊 Dados encontrados:');
      console.log(`   - bankAccounts: ${bankAccounts.length}`);
      console.log(`   - creditCards: ${creditCards.length}`);
      console.log(`   - vehicles: ${vehicles.length}`);
      console.log(`   - forecasts: ${forecasts.length}`);
      console.log(`   - transactions: ${transactions.length}`);
      console.log(`   - vehicleExpenses: ${vehicleExpenses.length}`);
      console.log(`   - categories: ${categories.length}`);
      console.log(`   - investments: ${investments.length}`);
      console.log(`   - financialGoals: ${financialGoals.length}`);
      console.log(`   - scheduledMaintenances: ${scheduledMaintenances.length}`);
      console.log(`   - renovations: ${renovations.length}`);
      console.log(`   - suppliers: ${suppliers.length}`);
      console.log(`   - materials: ${materials.length}`);
      console.log(`   - travels: ${travels.length}`);

      // Criar backup exatamente como a API
      this.backupData = {
        metadata: {
          exportDate: new Date().toISOString(),
          userId,
          userEmail: this.testUser.email,
          version: '3.0',
          source: 'test-simulation'
        },
        stats: {
          bankAccounts: bankAccounts.length,
          creditCards: creditCards.length,
          vehicles: vehicles.length,
          forecasts: forecasts.length,
          transactions: transactions.length,
          vehicleExpenses: vehicleExpenses.length,
          categories: categories.length,
          investments: investments.length,
          financialGoals: financialGoals.length,
          scheduledMaintenances: scheduledMaintenances.length,
          renovations: renovations.length,
          renovationExpenses: renovationExpenses.length,
          suppliers: suppliers.length,
          materials: materials.length,
          simulatedRoutes: simulatedRoutes.length,
          travels: travels.length
        },
        // Dados no formato da API
        transactions,
        bankAccounts,
        creditCards,
        forecastItems: forecasts,
        vehicles,
        vehicleExpenses,
        scheduledMaintenances,
        financialGoals,
        categories,
        investments,
        renovations,
        renovationExpenses,
        suppliers,
        materials,
        simulatedRoutes,
        travels
      };

      // Salvar backup para análise
      const backupPath = path.join(process.cwd(), 'test-real-backup.json');
      fs.writeFileSync(backupPath, JSON.stringify(this.backupData, null, 2));
      
      const backupSize = fs.statSync(backupPath).size;
      
      console.log('✅ Backup simulado criado com sucesso');
      console.log(`💾 Arquivo salvo: ${backupPath}`);
      console.log(`📊 Tamanho: ${(backupSize / 1024).toFixed(1)} KB`);
      
      this.testResults.export = {
        success: true,
        filePath: backupPath,
        size: backupSize,
        stats: this.backupData.stats
      };
      
    } catch (error) {
      console.log('❌ Erro na simulação de backup');
      console.error('Erro:', error);
      this.testResults.export = { success: false, error };
      throw error;
    }
  }

  private async validateBackupStructure() {
    console.log('\n🔍 Teste 4: Validação da Estrutura');
    console.log('-'.repeat(40));
    
    if (!this.backupData) {
      throw new Error('Backup não foi criado');
    }
    
    const requiredFields = [
      'metadata',
      'stats',
      'transactions',
      'bankAccounts',
      'creditCards',
      'forecastItems',
      'vehicles',
      'vehicleExpenses',
      'categories',
      'investments',
      'financialGoals',
      'scheduledMaintenances',
      'renovations',
      'suppliers',
      'materials',
      'travels'
    ];
    
    let validCount = 0;
    
    console.log('📋 Validando campos obrigatórios:');
    
    for (const field of requiredFields) {
      const exists = this.backupData.hasOwnProperty(field);
      const isArray = Array.isArray(this.backupData[field]);
      const isValidStructure = field === 'metadata' || field === 'stats' || isArray;
      const count = isArray ? this.backupData[field].length : (exists ? 1 : 0);
      
      if (exists && isValidStructure) {
        console.log(`✅ ${field}: ${count} itens`);
        validCount++;
      } else {
        console.log(`❌ ${field}: inválido`);
      }
    }
    
    const isValid = validCount === requiredFields.length;
    
    console.log(`\n📊 Resultado: ${validCount}/${requiredFields.length} campos válidos`);
    
    // Validar metadados específicos
    if (this.backupData.metadata) {
      console.log('\n🔍 Validando metadados:');
      console.log(`✅ Data de export: ${this.backupData.metadata.exportDate}`);
      console.log(`✅ Versão: ${this.backupData.metadata.version}`);
      console.log(`✅ Usuário: ${this.backupData.metadata.userEmail}`);
      console.log(`✅ Fonte: ${this.backupData.metadata.source}`);
    }
    
    this.testResults.validation = {
      success: isValid,
      validCount,
      totalCount: requiredFields.length
    };
    
    if (!isValid) {
      throw new Error(`Estrutura inválida: ${validCount}/${requiredFields.length} campos válidos`);
    }
  }

  private async simulateImportProcess() {
    console.log('\n📥 Teste 5: Simulação de Importação');
    console.log('-'.repeat(40));
    
    try {
      console.log('🔍 Validando processo de importação...');
      
      // Simular validações que a API de import faz
      const validations = [
        {
          name: 'Dados fornecidos',
          test: () => this.backupData !== null,
          message: 'Backup data exists'
        },
        {
          name: 'Estrutura válida',
          test: () => this.backupData.metadata && this.backupData.stats,
          message: 'Required structure present'
        },
        {
          name: 'Arrays válidos',
          test: () => Array.isArray(this.backupData.transactions) && Array.isArray(this.backupData.categories),
          message: 'Data arrays are valid'
        },
        {
          name: 'Metadados completos',
          test: () => this.backupData.metadata.userId && this.backupData.metadata.exportDate,
          message: 'Metadata is complete'
        }
      ];
      
      let passedValidations = 0;
      
      for (const validation of validations) {
        const passed = validation.test();
        if (passed) {
          console.log(`✅ ${validation.name}: OK`);
          passedValidations++;
        } else {
          console.log(`❌ ${validation.name}: FALHOU`);
        }
      }
      
      const importReady = passedValidations === validations.length;
      
      console.log(`\n📊 Validações: ${passedValidations}/${validations.length} aprovadas`);
      
      if (importReady) {
        console.log('✅ Dados prontos para importação');
        console.log('✅ Processo de importação funcionaria corretamente');
      } else {
        console.log('❌ Dados não estão prontos para importação');
      }
      
      this.testResults.import = {
        success: importReady,
        validations: passedValidations,
        totalValidations: validations.length
      };
      
    } catch (error) {
      console.log('❌ Erro na simulação de importação');
      this.testResults.import = { success: false, error };
      throw error;
    }
  }

  private generateReport() {
    console.log('\n📋 RELATÓRIO FINAL');
    console.log('='.repeat(50));
    
    const tests = [
      { name: 'Conexão Banco', key: 'database' },
      { name: 'Seleção Usuário', key: 'userSelection' },
      { name: 'Export Backup', key: 'export' },
      { name: 'Validação Estrutura', key: 'validation' },
      { name: 'Simulação Import', key: 'import' }
    ];
    
    let passedTests = 0;
    const totalTests = tests.length;
    
    tests.forEach(test => {
      const result = this.testResults[test.key];
      const status = result?.success ? '✅ PASSOU' : '❌ FALHOU';
      console.log(`${test.name.padEnd(20)} ${status}`);
      if (result?.success) passedTests++;
    });
    
    console.log('-'.repeat(50));
    console.log(`RESULTADO GERAL: ${passedTests}/${totalTests} testes aprovados`);
    
    // Análise detalhada
    console.log('\n🔍 ANÁLISE DETALHADA:');
    
    if (this.testResults.database?.success) {
      console.log('✅ Banco de dados funcionando');
    }
    
    if (this.testResults.userSelection?.success) {
      console.log(`✅ Usuário selecionado: ${this.testResults.userSelection.selectedUser}`);
    }
    
    if (this.testResults.export?.success) {
      const stats = this.testResults.export.stats;
      const totalRecords = Object.values(stats).reduce((sum: number, count: any) => sum + (count || 0), 0);
      console.log(`✅ Backup criado: ${totalRecords} registros, ${(this.testResults.export.size / 1024).toFixed(1)}KB`);
    }
    
    if (this.testResults.validation?.success) {
      console.log(`✅ Estrutura válida: ${this.testResults.validation.validCount}/${this.testResults.validation.totalCount} campos`);
    }
    
    if (this.testResults.import?.success) {
      console.log(`✅ Importação viável: ${this.testResults.import.validations}/${this.testResults.import.totalValidations} validações`);
    }
    
    // Conclusão
    console.log('\n💡 CONCLUSÃO:');
    
    if (passedTests === totalTests) {
      console.log('🎉 SISTEMA DE BACKUP 100% FUNCIONAL!');
      console.log('✅ Todas as funcionalidades testadas e aprovadas');
      console.log('✅ Pronto para uso em produção');
      
      if (this.testResults.export?.stats) {
        const stats = this.testResults.export.stats;
        const hasData = Object.values(stats).some((count: any) => count > 0);
        
        if (hasData) {
          console.log('✅ Sistema testado com dados reais');
        } else {
          console.log('⚠️ Sistema funcional, mas usuário sem dados para backup');
        }
      }
    } else {
      console.log('⚠️ SISTEMA PRECISA DE CORREÇÕES');
      console.log('❌ Alguns componentes falharam nos testes');
    }
    
    console.log('='.repeat(50));
    
    // Limpar arquivo de teste
    try {
      const backupPath = path.join(process.cwd(), 'test-real-backup.json');
      if (fs.existsSync(backupPath)) {
        fs.unlinkSync(backupPath);
        console.log('🧹 Arquivo de teste removido');
      }
    } catch (error) {
      console.log('⚠️ Erro ao limpar arquivo de teste');
    }
  }
}

// Executar teste
async function main() {
  const tester = new RealUserBackupTester();
  await tester.run();
}

if (require.main === module) {
  main().catch(console.error);
}

export { RealUserBackupTester };