#!/usr/bin/env node

/**
 * Teste simples de sessão NextAuth
 * Simula o que acontece após o login
 */

const https = require('https');
const http = require('http');

const BASE_URL = 'http://72.60.195.200:3000';
const TEST_EMAIL = 'admin@financas.com';
const TEST_PASSWORD = 'Test123!'; // Esta senha precisa ser verificada no banco

console.log('🔍 Testando sessão NextAuth...\n');

// Função para testar endpoint
async function testEndpoint(url, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data: data ? JSON.parse(data) : null
        });
      });
    });

    req.on('error', reject);
    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error('Timeout'));
    });

    if (options.body) {
      req.write(options.body);
    }
    req.end();
  });
}

async function runTests() {
  console.log('1. 📋 Testando endpoint de saúde...');
  try {
    const health = await testEndpoint(`${BASE_URL}/api/health`);
    console.log(`   Status: ${health.status}`);
    console.log(`   Resposta: ${JSON.stringify(health.data)}`);
  } catch (error) {
    console.log(`   ❌ Erro: ${error.message}`);
  }

  console.log('\n2. 🔍 Testando debug auth...');
  try {
    const debug = await testEndpoint(`${BASE_URL}/api/debug-auth?token=debug-financas-zen-2025`);
    console.log(`   Status: ${debug.status}`);
    if (debug.data) {
      console.log(`   NEXTAUTH_URL: ${debug.data.env?.nextauth_url}`);
      console.log(`   NODE_ENV: ${debug.data.env?.node_env}`);
      console.log(`   Usuários no banco: ${debug.data.database?.user_count}`);
    }
  } catch (error) {
    console.log(`   ❌ Erro: ${error.message}`);
  }

  console.log('\n3. 🍪 Testando cookies/sessão...');
  try {
    // Primeiro, fazer uma requisição para ver cookies
    const initial = await testEndpoint(`${BASE_URL}/api/auth/session`);
    console.log(`   Status: ${initial.status}`);
    console.log(`   Sessão: ${JSON.stringify(initial.data)}`);
    
    if (initial.headers['set-cookie']) {
      console.log(`   Cookies recebidos: ${initial.headers['set-cookie'].length}`);
      initial.headers['set-cookie'].forEach((cookie, i) => {
        console.log(`     ${i + 1}. ${cookie.substring(0, 50)}...`);
      });
    } else {
      console.log(`   ⚠️  Nenhum cookie recebido`);
    }
  } catch (error) {
    console.log(`   ❌ Erro: ${error.message}`);
  }

  console.log('\n4. 🔧 Verificando configuração do NextAuth...');
  console.log('   Para verificar manualmente:');
  console.log(`   - Acesse: ${BASE_URL}/api/auth/providers`);
  console.log(`   - Acesse: ${BASE_URL}/api/auth/csrf`);
  console.log(`   - Acesse: ${BASE_URL}/api/auth/session`);

  console.log('\n5. 🎯 Problemas comuns:');
  console.log('   a) Cookie secure=true em HTTP (deve ser false)');
  console.log('   b) NEXTAUTH_URL não corresponde à URL de acesso');
  console.log('   c) Secret do NextAuth incorreto');
  console.log('   d) Problemas com CORS/headers');
  console.log('   e) Banco de dados não acessível');

  console.log('\n6. 🔍 Comandos para diagnóstico:');
  console.log('   curl -v http://72.60.195.200:3000/api/auth/session');
  console.log('   curl -v http://72.60.195.200:3000/api/auth/providers');
  console.log('   curl -v http://72.60.195.200:3000/api/debug-auth?token=debug-financas-zen-2025');

  console.log('\n7. 🛠️  Soluções possíveis:');
  console.log('   a) Verificar .env.production: NEXTAUTH_URL=http://72.60.195.200:3000');
  console.log('   b) Verificar auth.ts: secure deve ser false para HTTP');
  console.log('   c) Limpar cookies do navegador e testar novamente');
  console.log('   d) Verificar logs do servidor: pm2 logs financaskvm');
  console.log('   e) Testar em navegador anônimo/incógnito');
}

runTests().catch(console.error);