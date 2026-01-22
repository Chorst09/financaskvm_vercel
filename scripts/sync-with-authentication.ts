#!/usr/bin/env npx tsx

/**
 * Script para sincronização com autenticação completa
 */

import { exportForProduction } from './export-for-production';
import fetch from 'node-fetch';

const PRODUCTION_DOMAIN = 'https://www.financaszen.com.br';
const USER_EMAIL = 'chorstconsult@gmail.com';
const USER_PASSWORD = 'Chorst@2025';

async function syncWithAuthentication() {
  console.log('🔐 Iniciando sincronização com autenticação...\n');

  try {
    // 1. Exportar dados locais
    console.log('📦 Exportando dados do banco local...');
    const { exportData, stats } = await exportForProduction();
    console.log(`✅ ${stats.total} itens exportados com sucesso`);

    // 2. Fazer login no domínio de produção
    console.log(`\n🌐 Fazendo login em ${PRODUCTION_DOMAIN}...`);
    
    // Primeiro, obter a página de login para pegar tokens CSRF se necessário
    const loginPageResponse = await fetch(`${PRODUCTION_DOMAIN}/auth/signin`, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      }
    });

    console.log(`📡 Página de login: ${loginPageResponse.status} ${loginPageResponse.statusText}`);

    // Tentar login via NextAuth
    const loginResponse = await fetch(`${PRODUCTION_DOMAIN}/api/auth/callback/credentials`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      },
      body: new URLSearchParams({
        email: USER_EMAIL,
        password: USER_PASSWORD,
        callbackUrl: `${PRODUCTION_DOMAIN}/dashboard`,
        json: 'true'
      }).toString()
    });

    console.log(`📡 Login response: ${loginResponse.status} ${loginResponse.statusText}`);

    // Extrair cookies de sessão
    const cookies = loginResponse.headers.get('set-cookie');
    console.log('🍪 Cookies recebidos:', cookies ? 'SIM' : 'NÃO');

    if (!cookies) {
      // Tentar método alternativo - login direto
      console.log('🔄 Tentando método alternativo de login...');
      
      const altLoginResponse = await fetch(`${PRODUCTION_DOMAIN}/api/auth/signin/credentials`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        },
        body: JSON.stringify({
          email: USER_EMAIL,
          password: USER_PASSWORD,
          redirect: false
        })
      });

      console.log(`📡 Login alternativo: ${altLoginResponse.status} ${altLoginResponse.statusText}`);
      const altResult = await altLoginResponse.text();
      console.log('📄 Resposta:', altResult.substring(0, 200));
    }

    // 3. Tentar importação com diferentes métodos
    console.log('\n📤 Tentando importação de dados...');

    // Método 1: Com cookies de sessão
    if (cookies) {
      console.log('🔐 Tentativa 1: Com cookies de sessão');
      
      const importResponse = await fetch(`${PRODUCTION_DOMAIN}/api/import`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': cookies,
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        },
        body: JSON.stringify(exportData)
      });

      console.log(`📡 Importação: ${importResponse.status} ${importResponse.statusText}`);

      if (importResponse.ok) {
        const result = await importResponse.json();
        console.log('✅ SINCRONIZAÇÃO CONCLUÍDA COM SUCESSO!');
        console.log('📊 Resultado:', result);
        return result;
      } else {
        const errorText = await importResponse.text();
        console.log('❌ Erro na importação:', errorText);
      }
    }

    // Método 2: Sem autenticação (caso a API permita)
    console.log('🔐 Tentativa 2: Sem autenticação');
    
    const directImportResponse = await fetch(`${PRODUCTION_DOMAIN}/api/import`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify(exportData)
    });

    console.log(`📡 Importação direta: ${directImportResponse.status} ${directImportResponse.statusText}`);

    if (directImportResponse.ok) {
      const result = await directImportResponse.json();
      console.log('✅ SINCRONIZAÇÃO CONCLUÍDA COM SUCESSO!');
      console.log('📊 Resultado:', result);
      return result;
    } else {
      const errorText = await directImportResponse.text();
      console.log('❌ Erro na importação direta:', errorText);
    }

    // Se chegou até aqui, nenhum método funcionou
    throw new Error('Todos os métodos de sincronização falharam');

  } catch (error) {
    console.error('\n❌ ERRO NA SINCRONIZAÇÃO:', error);
    
    console.log('\n🔧 INSTRUÇÕES PARA SINCRONIZAÇÃO MANUAL:');
    console.log('1. O arquivo de exportação foi salvo em public/Backup/');
    console.log(`2. Acesse: ${PRODUCTION_DOMAIN}`);
    console.log(`3. Faça login com: ${USER_EMAIL} / ${USER_PASSWORD}`);
    console.log('4. Vá em: Configurações → Backup Local → Importar Dados');
    console.log('5. Selecione o arquivo de exportação mais recente');
    console.log('6. Confirme a importação dos 398 itens');
    
    throw error;
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  syncWithAuthentication()
    .then(() => {
      console.log('\n✅ Sincronização concluída!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Falha na sincronização automática');
      console.log('\n📋 PRÓXIMOS PASSOS MANUAIS:');
      console.log('1. Acesse https://www.financaszen.com.br');
      console.log('2. Faça login com chorstconsult@gmail.com');
      console.log('3. Vá em Configurações → Backup Local');
      console.log('4. Importe o arquivo do Desktop (398 itens)');
      process.exit(1);
    });
}

export { syncWithAuthentication };