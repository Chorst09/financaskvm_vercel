#!/usr/bin/env tsx

/**
 * Script para configurar Cloudflare D1 com Vercel
 * 
 * Uso:
 * npx tsx SCRIPTS/setup-d1-cloudflare.ts
 */

import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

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

function section(title: string) {
  console.log('\n');
  log(`${'='.repeat(60)}`, 'blue');
  log(`  ${title}`, 'blue');
  log(`${'='.repeat(60)}`, 'blue');
}

async function main() {
  section('Configuração Cloudflare D1 + Vercel');

  // Passo 1: Verificar dependências
  log('\n📦 Verificando dependências...', 'yellow');
  
  try {
    const packageJson = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf-8')
    );

    const needsInstall = [];
    if (!packageJson.devDependencies?.wrangler) {
      needsInstall.push('wrangler');
    }
    if (!packageJson.devDependencies?.['@cloudflare/workers-types']) {
      needsInstall.push('@cloudflare/workers-types');
    }

    if (needsInstall.length > 0) {
      log(`\n⚠️  Faltam dependências: ${needsInstall.join(', ')}`, 'yellow');
      log('Instalando...', 'yellow');
      execSync(`npm install --save-dev ${needsInstall.join(' ')}`, {
        stdio: 'inherit',
      });
      log('✅ Dependências instaladas', 'green');
    } else {
      log('✅ Todas as dependências estão instaladas', 'green');
    }
  } catch (error) {
    log('❌ Erro ao verificar dependências', 'red');
    console.error(error);
    process.exit(1);
  }

  // Passo 2: Criar wrangler.toml
  log('\n📝 Criando wrangler.toml...', 'yellow');

  const wranglerContent = `# Cloudflare Workers Configuration for D1
name = "financas-zen"
type = "service"
account_id = "YOUR_ACCOUNT_ID"
database_id = "YOUR_DATABASE_ID"

# Environments
[env.production]
vars = { ENVIRONMENT = "production" }

[env.development]
vars = { ENVIRONMENT = "development" }

# D1 Database Binding
[[d1_databases]]
binding = "DB"
database_name = "financas-zen"
database_id = "YOUR_DATABASE_ID"
`;

  const wranglerPath = path.join(process.cwd(), 'wrangler.toml');
  if (!fs.existsSync(wranglerPath)) {
    fs.writeFileSync(wranglerPath, wranglerContent);
    log('✅ wrangler.toml criado', 'green');
  } else {
    log('⚠️  wrangler.toml já existe', 'yellow');
  }

  // Passo 3: Criar cliente D1
  log('\n📝 Criando cliente D1...', 'yellow');

  const d1ClientContent = `import { D1Database } from '@cloudflare/workers-types';

/**
 * Cliente para Cloudflare D1
 * Fornece interface para executar queries no banco de dados distribuído
 */

interface D1QueryResult {
  success: boolean;
  results?: any[];
  error?: string;
}

export async function queryD1(
  sql: string,
  params?: any[]
): Promise<D1QueryResult> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID;
  const apiToken = process.env.CLOUDFLARE_D1_API_TOKEN;

  if (!accountId || !databaseId || !apiToken) {
    return {
      success: false,
      error: 'D1 credentials not configured. Check environment variables.',
    };
  }

  try {
    const response = await fetch(
      \`https://api.cloudflare.com/client/v4/accounts/\${accountId}/d1/database/\${databaseId}/query\`,
      {
        method: 'POST',
        headers: {
          'Authorization': \`Bearer \${apiToken}\`,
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
      return {
        success: false,
        error: data.errors?.[0]?.message || 'Query failed',
      };
    }

    return {
      success: true,
      results: data.result?.[0]?.results || [],
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Executar query e retornar primeira linha
 */
export async function queryD1One(
  sql: string,
  params?: any[]
): Promise<any | null> {
  const result = await queryD1(sql, params);
  return result.success ? result.results?.[0] || null : null;
}

/**
 * Executar query e retornar todas as linhas
 */
export async function queryD1All(
  sql: string,
  params?: any[]
): Promise<any[]> {
  const result = await queryD1(sql, params);
  return result.success ? result.results || [] : [];
}

/**
 * Executar query de escrita (INSERT, UPDATE, DELETE)
 */
export async function executeD1(
  sql: string,
  params?: any[]
): Promise<{ success: boolean; changes?: number; error?: string }> {
  const result = await queryD1(sql, params);
  return {
    success: result.success,
    changes: result.results?.[0]?.meta?.changes,
    error: result.error,
  };
}
`;

  const d1ClientPath = path.join(process.cwd(), 'src/lib/d1-client.ts');
  const d1Dir = path.dirname(d1ClientPath);

  if (!fs.existsSync(d1Dir)) {
    fs.mkdirSync(d1Dir, { recursive: true });
  }

  if (!fs.existsSync(d1ClientPath)) {
    fs.writeFileSync(d1ClientPath, d1ClientContent);
    log('✅ Cliente D1 criado em src/lib/d1-client.ts', 'green');
  } else {
    log('⚠️  src/lib/d1-client.ts já existe', 'yellow');
  }

  // Passo 4: Criar exemplo de uso
  log('\n📝 Criando exemplo de uso...', 'yellow');

  const exampleContent = `/**
 * Exemplo de uso do cliente D1
 * 
 * Coloque este código em uma rota API para testar
 */

import { queryD1All, queryD1One, executeD1 } from '@/lib/d1-client';

// Exemplo 1: Buscar todos os usuários
export async function getAllUsers() {
  return await queryD1All('SELECT id, email, name FROM users LIMIT 10');
}

// Exemplo 2: Buscar um usuário por ID
export async function getUserById(id: string) {
  return await queryD1One(
    'SELECT * FROM users WHERE id = ?',
    [id]
  );
}

// Exemplo 3: Criar um novo usuário
export async function createUser(email: string, name: string) {
  return await executeD1(
    'INSERT INTO users (id, email, name, createdAt) VALUES (?, ?, ?, ?)',
    [crypto.randomUUID(), email, name, new Date().toISOString()]
  );
}

// Exemplo 4: Atualizar usuário
export async function updateUser(id: string, name: string) {
  return await executeD1(
    'UPDATE users SET name = ?, updatedAt = ? WHERE id = ?',
    [name, new Date().toISOString(), id]
  );
}

// Exemplo 5: Deletar usuário
export async function deleteUser(id: string) {
  return await executeD1(
    'DELETE FROM users WHERE id = ?',
    [id]
  );
}
`;

  const examplePath = path.join(
    process.cwd(),
    'src/lib/d1-examples.ts'
  );

  if (!fs.existsSync(examplePath)) {
    fs.writeFileSync(examplePath, exampleContent);
    log('✅ Exemplos criados em src/lib/d1-examples.ts', 'green');
  }

  // Passo 5: Instruções finais
  section('Próximos Passos');

  log('\n1️⃣  Configure as credenciais no Vercel:', 'yellow');
  log('   - Acesse: https://vercel.com/dashboard', 'reset');
  log('   - Vá para: Settings → Environment Variables', 'reset');
  log('   - Adicione:', 'reset');
  log('     • CLOUDFLARE_ACCOUNT_ID', 'reset');
  log('     • CLOUDFLARE_D1_DATABASE_ID', 'reset');
  log('     • CLOUDFLARE_D1_API_TOKEN', 'reset');

  log('\n2️⃣  Obtenha as credenciais no Cloudflare:', 'yellow');
  log('   - Acesse: https://dash.cloudflare.com', 'reset');
  log('   - Vá para: Workers & Pages → D1', 'reset');
  log('   - Clique no seu banco de dados', 'reset');
  log('   - Copie: Account ID e Database ID', 'reset');
  log('   - Gere um API Token em: My Profile → API Tokens', 'reset');

  log('\n3️⃣  Atualize wrangler.toml:', 'yellow');
  log('   - Abra: wrangler.toml', 'reset');
  log('   - Substitua YOUR_ACCOUNT_ID e YOUR_DATABASE_ID', 'reset');

  log('\n4️⃣  Teste a conexão:', 'yellow');
  log('   - Crie uma rota API que use queryD1All()', 'reset');
  log('   - Faça uma requisição GET para testar', 'reset');

  log('\n5️⃣  Leia a documentação completa:', 'yellow');
  log('   - Arquivo: docs/CLOUDFLARE_D1_SETUP_COMPLETO.md', 'reset');

  section('✅ Configuração Inicial Concluída!');

  log('\nArquivos criados:', 'green');
  log('  ✓ wrangler.toml', 'green');
  log('  ✓ src/lib/d1-client.ts', 'green');
  log('  ✓ src/lib/d1-examples.ts', 'green');

  log('\nDocumentação:', 'green');
  log('  ✓ docs/CLOUDFLARE_D1_SETUP_COMPLETO.md', 'green');

  log('\n💡 Dica: Comece pela Fase 1 do guia completo!', 'blue');
}

main().catch((error) => {
  log('\n❌ Erro durante a configuração:', 'red');
  console.error(error);
  process.exit(1);
});
