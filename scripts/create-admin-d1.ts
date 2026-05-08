#!/usr/bin/env tsx

/**
 * Script para criar usuário admin no Cloudflare D1
 * 
 * Uso:
 * npx tsx SCRIPTS/create-admin-d1.ts
 */

import fetch from 'node-fetch';
import bcrypt from 'bcryptjs';
import * as readline from 'readline';

const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || '9359b3ca25a0035c211a8cbf3f76b851';
const DATABASE_ID = process.env.CLOUDFLARE_D1_DATABASE_ID || '1505c883-afa9-4c29-a00f-f9760e80b6ce';
const API_TOKEN = process.env.CLOUDFLARE_D1_API_TOKEN || 'W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK';

const API_URL = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/d1/database/${DATABASE_ID}/query`;

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
};

function log(message: string, color: keyof typeof colors = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function queryD1(sql: string, params?: any[]) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sql,
      params: params || [],
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.errors?.[0]?.message || 'Query failed');
  }

  return data.result?.[0]?.results || [];
}

function prompt(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function main() {
  log('\n🔐 Criar Usuário Admin no Cloudflare D1\n', 'blue');

  try {
    // Obter dados do usuário
    const email = await prompt('📧 Email do admin: ');
    const name = await prompt('👤 Nome do admin: ');
    const password = await prompt('🔑 Senha do admin: ');

    if (!email || !name || !password) {
      log('❌ Todos os campos são obrigatórios', 'red');
      process.exit(1);
    }

    log('\n⏳ Criando usuário admin...', 'yellow');

    // Verificar se usuário já existe
    const existing = await queryD1(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      log('❌ Usuário com este email já existe', 'red');
      process.exit(1);
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10);

    // Criar usuário
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await queryD1(
      `INSERT INTO users (id, email, name, password, role, status, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, email, name, hashedPassword, 'admin', 'active', now, now]
    );

    log('\n✅ Usuário admin criado com sucesso!\n', 'green');
    log('📋 Dados do Admin:', 'blue');
    log(`   Email: ${email}`, 'reset');
    log(`   Nome: ${name}`, 'reset');
    log(`   Senha: ${password}`, 'reset');
    log(`   ID: ${id}`, 'reset');
    log(`   Role: admin`, 'reset');
    log(`   Status: active`, 'reset');

    log('\n🚀 Você pode fazer login com:', 'green');
    log(`   Email: ${email}`, 'reset');
    log(`   Senha: ${password}`, 'reset');

    log('\n');
  } catch (error) {
    log(`\n❌ Erro: ${error.message}\n`, 'red');
    process.exit(1);
  }
}

main();
