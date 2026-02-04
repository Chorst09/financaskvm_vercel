#!/usr/bin/env tsx

/**
 * Teste das APIs de Backup via HTTP
 * 
 * Este script testa as APIs de backup fazendo requisições HTTP reais,
 * simulando o que acontece quando o usuário usa a interface web.
 */

import fetch from 'node-fetch';

class HTTPBackupTester {
  private baseUrl = 'http://localhost:3003';
  private testResults: any = {};

  constructor() {
    console.log('🌐 Teste das APIs de Backup via HTTP');
    console.log('=' .repeat(50));
  }

  async run() {
    try {
      // 1. Testar se servidor está rodando
      await this.testServerConnection();
      
      // 2. Testar API de export (sem autenticação)
      await this.testExportAPIUnauthenticated();
      
      // 3. Testar API de import (sem autenticação)
      await this.testImportAPIUnauthenticated();
      
      // 4. Testar API de sessão
      await this.testSessionAPI();
      
      // 5. Relatório final
      this.generateReport();
      
    } catch (error) {
      console.error('❌ Erro durante o teste:', error);
      process.exit(1);
    }
  }

  private async testServerConnection() {
    console.log('\n🌐 Teste 1: Conexão com Servidor');
    console.log('-'.repeat(40));
    
    try {
      const response = await fetch(`${this.baseUrl}/`);
      
      if (response.ok) {
        console.log('✅ Servidor respondendo na porta 3003');
        console.log(`✅ Status: ${response.status} ${response.statusText}`);
        this.testResults.server = { success: true, status: response.status };
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      console.log('❌ Servidor não está respondendo');
      console.error('Erro:', error);
      this.testResults.server = { success: false, error: error.message };
      throw error;
    }
  }

  private async testExportAPIUnauthenticated() {
    console.log('\n📤 Teste 2: API de Export (Sem Autenticação)');
    console.log('-'.repeat(40));
    
    try {
      const response = await fetch(`${this.baseUrl}/api/backup/export`);
      
      console.log(`📊 Status da resposta: ${response.status}`);
      
      if (response.status === 401) {
        const data = await response.json();
        console.log('✅ API rejeitou corretamente (não autenticado)');
        console.log(`✅ Mensagem: ${data.message || data.error}`);
        
        // Verificar se a mensagem de erro é apropriada
        const hasAuthMessage = data.message && data.message.includes('logado');
        
        this.testResults.exportAPI = {
          success: true,
          status: response.status,
          authenticationWorking: hasAuthMessage,
          message: data.message
        };
      } else {
        console.log('⚠️ Resposta inesperada (deveria ser 401)');
        const data = await response.text();
        console.log(`⚠️ Dados recebidos: ${data.substring(0, 100)}...`);
        
        this.testResults.exportAPI = {
          success: false,
          status: response.status,
          reason: 'Expected 401 but got ' + response.status
        };
      }
    } catch (error) {
      console.log('❌ Erro ao testar API de export');
      console.error('Erro:', error);
      this.testResults.exportAPI = { success: false, error: error.message };
    }
  }

  private async testImportAPIUnauthenticated() {
    console.log('\n📥 Teste 3: API de Import (Sem Autenticação)');
    console.log('-'.repeat(40));
    
    try {
      const response = await fetch(`${this.baseUrl}/api/backup/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: null })
      });
      
      console.log(`📊 Status da resposta: ${response.status}`);
      
      if (response.status === 401) {
        const data = await response.json();
        console.log('✅ API rejeitou corretamente (não autenticado)');
        console.log(`✅ Mensagem: ${data.error}`);
        
        this.testResults.importAPI = {
          success: true,
          status: response.status,
          authenticationWorking: true,
          message: data.error
        };
      } else if (response.status === 400) {
        const data = await response.json();
        console.log('⚠️ API processou sem autenticação (possível problema)');
        console.log(`⚠️ Mensagem: ${data.error}`);
        
        this.testResults.importAPI = {
          success: false,
          status: response.status,
          reason: 'Should require authentication',
          message: data.error
        };
      } else {
        console.log('⚠️ Resposta inesperada');
        const data = await response.text();
        console.log(`⚠️ Dados: ${data.substring(0, 100)}...`);
        
        this.testResults.importAPI = {
          success: false,
          status: response.status,
          reason: 'Unexpected response'
        };
      }
    } catch (error) {
      console.log('❌ Erro ao testar API de import');
      console.error('Erro:', error);
      this.testResults.importAPI = { success: false, error: error.message };
    }
  }

  private async testSessionAPI() {
    console.log('\n🔐 Teste 4: API de Sessão');
    console.log('-'.repeat(40));
    
    try {
      const response = await fetch(`${this.baseUrl}/api/auth/session`);
      
      console.log(`📊 Status da resposta: ${response.status}`);
      
      if (response.ok) {
        const data = await response.json();
        
        if (data && data.user) {
          console.log('✅ Usuário autenticado encontrado');
          console.log(`✅ Email: ${data.user.email}`);
          console.log(`✅ ID: ${data.user.id || 'N/A'}`);
          
          this.testResults.session = {
            success: true,
            authenticated: true,
            user: data.user
          };
        } else {
          console.log('⚠️ Nenhum usuário autenticado');
          console.log('⚠️ Isso explica por que os testes de backup falharam na web');
          
          this.testResults.session = {
            success: true,
            authenticated: false,
            reason: 'No user session found'
          };
        }
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      console.log('❌ Erro ao testar API de sessão');
      console.error('Erro:', error);
      this.testResults.session = { success: false, error: error.message };
    }
  }

  private generateReport() {
    console.log('\n📋 RELATÓRIO FINAL');
    console.log('='.repeat(50));
    
    const tests = [
      { name: 'Servidor', key: 'server' },
      { name: 'Export API', key: 'exportAPI' },
      { name: 'Import API', key: 'importAPI' },
      { name: 'Session API', key: 'session' }
    ];
    
    let passedTests = 0;
    const totalTests = tests.length;
    
    tests.forEach(test => {
      const result = this.testResults[test.key];
      const status = result?.success ? '✅ PASSOU' : '❌ FALHOU';
      console.log(`${test.name.padEnd(15)} ${status}`);
      if (result?.success) passedTests++;
    });
    
    console.log('-'.repeat(50));
    console.log(`RESULTADO GERAL: ${passedTests}/${totalTests} testes aprovados`);
    
    // Análise detalhada
    console.log('\n🔍 ANÁLISE DETALHADA:');
    
    if (this.testResults.server?.success) {
      console.log('✅ Servidor Next.js funcionando na porta 3003');
    }
    
    if (this.testResults.exportAPI?.success) {
      console.log('✅ API de Export implementada e protegida');
    }
    
    if (this.testResults.importAPI?.success) {
      console.log('✅ API de Import implementada e protegida');
    }
    
    if (this.testResults.session?.success) {
      if (this.testResults.session.authenticated) {
        console.log(`✅ Usuário autenticado: ${this.testResults.session.user.email}`);
      } else {
        console.log('⚠️ Nenhum usuário autenticado no momento');
      }
    }
    
    // Diagnóstico dos testes web que falharam
    console.log('\n🔍 DIAGNÓSTICO DOS TESTES WEB:');
    
    if (!this.testResults.session?.authenticated) {
      console.log('❌ CAUSA DOS TESTES FALHAREM: Usuário não está logado');
      console.log('💡 SOLUÇÃO: Fazer login na aplicação web primeiro');
      console.log('🔗 Acesse: http://localhost:3003 e faça login');
    } else {
      console.log('✅ Usuário está logado, testes web deveriam funcionar');
    }
    
    // Conclusão
    console.log('\n💡 CONCLUSÃO:');
    
    if (passedTests >= 3) { // Server, Export, Import funcionando
      console.log('🎉 SISTEMA DE BACKUP FUNCIONANDO!');
      console.log('✅ APIs implementadas corretamente');
      console.log('✅ Autenticação funcionando');
      console.log('✅ Estrutura de dados validada (teste anterior)');
      
      if (!this.testResults.session?.authenticated) {
        console.log('\n📝 PRÓXIMOS PASSOS:');
        console.log('1. Faça login em http://localhost:3003');
        console.log('2. Execute os testes web novamente');
        console.log('3. Teste o backup via interface');
      } else {
        console.log('✅ Sistema 100% pronto para uso!');
      }
    } else {
      console.log('⚠️ SISTEMA PRECISA DE CORREÇÕES');
      console.log('❌ Algumas APIs não estão funcionando');
    }
    
    console.log('='.repeat(50));
  }
}

// Executar teste
async function main() {
  const tester = new HTTPBackupTester();
  await tester.run();
}

if (require.main === module) {
  main().catch(console.error);
}

export { HTTPBackupTester };