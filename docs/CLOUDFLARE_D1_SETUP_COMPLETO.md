# Configuração Completa: Cloudflare D1 + Vercel

## 📋 Visão Geral

Este guia mostra como configurar o Cloudflare D1 (banco de dados SQLite distribuído) com seu projeto Next.js publicado no Vercel.

**Status atual do seu projeto:**
- ✅ Publicado no Vercel
- ✅ Usando PostgreSQL + Prisma
- ⚠️ Precisa de adaptações para D1

---

## 🎯 Fase 1: Preparação (Hoje)

### 1.1 Criar conta Cloudflare (se não tiver)

1. Acesse [cloudflare.com](https://www.cloudflare.com)
2. Clique em "Sign Up"
3. Complete o registro com email e senha
4. Confirme o email

### 1.2 Criar um banco D1

1. No painel Cloudflare, vá para **Workers & Pages** → **D1**
2. Clique em **Create Database**
3. Nomeie como: `financas-zen-prod` (ou seu nome preferido)
4. Selecione a região mais próxima (ex: São Paulo)
5. Clique em **Create**

### 1.3 Obter credenciais D1

Após criar o banco, você verá:

```
Database ID: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
Account ID: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

Anote esses valores. Você também precisa de um **API Token**:

1. Vá para **My Profile** → **API Tokens**
2. Clique em **Create Token**
3. Use o template "Edit Cloudflare Workers"
4. Permissões necessárias:
   - ✅ Account.D1 Database (Edit)
   - ✅ Account.Workers (Edit)
5. Clique em **Continue to Summary** → **Create Token**
6. Copie o token (você não verá novamente)

---

## 🔧 Fase 2: Configurar Variáveis no Vercel

### 2.1 Adicionar secrets no Vercel

1. Acesse seu projeto no [Vercel Dashboard](https://vercel.com/dashboard)
2. Vá para **Settings** → **Environment Variables**
3. Adicione as seguintes variáveis:

```
CLOUDFLARE_ACCOUNT_ID = seu_account_id
CLOUDFLARE_D1_DATABASE_ID = seu_database_id
CLOUDFLARE_D1_API_TOKEN = seu_api_token
```

4. Certifique-se de que estão disponíveis em:
   - ✅ Production
   - ✅ Preview
   - ✅ Development

5. Clique em **Save**

### 2.2 Verificar variáveis existentes

Mantenha também:
- `DATABASE_URL` (PostgreSQL atual - para transição)
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `CRON_SECRET`

---

## 📦 Fase 3: Preparar o Código

### 3.1 Instalar dependências D1

```bash
npm install @cloudflare/workers-types wrangler
```

### 3.2 Criar arquivo de configuração D1

Crie `wrangler.toml` na raiz do projeto:

```toml
name = "financas-zen"
type = "service"
account_id = "seu_account_id"
database_id = "seu_database_id"

[env.production]
vars = { ENVIRONMENT = "production" }

[env.development]
vars = { ENVIRONMENT = "development" }
```

### 3.3 Criar cliente D1

Crie `src/lib/d1-client.ts`:

```typescript
import { D1Database } from '@cloudflare/workers-types';

let d1Instance: D1Database | null = null;

export function getD1Client(): D1Database {
  if (!d1Instance) {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID;
    const apiToken = process.env.CLOUDFLARE_D1_API_TOKEN;

    if (!accountId || !databaseId || !apiToken) {
      throw new Error('D1 credentials not configured');
    }

    // Implementação será feita na Fase 4
  }
  return d1Instance!;
}

export async function queryD1(sql: string, params?: any[]) {
  const client = getD1Client();
  // Implementação será feita na Fase 4
}
```

---

## 🚀 Fase 4: Migração de Dados (Próxima Etapa)

### 4.1 Exportar dados do PostgreSQL

```bash
# Exportar schema
pg_dump -h seu_host -U seu_usuario -d seu_banco --schema-only > schema.sql

# Exportar dados
pg_dump -h seu_host -U seu_usuario -d seu_banco --data-only > data.sql
```

### 4.2 Converter para SQLite

Use ferramentas como:
- [pgloader](https://pgloader.io/) - Recomendado
- [DBeaver](https://dbeaver.io/) - Interface gráfica

### 4.3 Importar no D1

```bash
# Via Wrangler
wrangler d1 execute financas-zen --file=schema.sql --remote
wrangler d1 execute financas-zen --file=data.sql --remote
```

---

## 🔄 Fase 5: Adaptar Código (Próxima Etapa)

### 5.1 Opção A: Usar Drizzle ORM (Recomendado)

```bash
npm install drizzle-orm drizzle-kit
```

Crie `src/db/schema.ts` com definições Drizzle compatíveis com SQLite.

### 5.2 Opção B: Usar SQL Direto

Crie helpers para queries D1:

```typescript
export async function executeQuery(sql: string, params?: any[]) {
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/d1/database/${process.env.CLOUDFLARE_D1_DATABASE_ID}/query`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.CLOUDFLARE_D1_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sql, params }),
    }
  );
  return response.json();
}
```

---

## ✅ Checklist de Configuração

- [ ] Conta Cloudflare criada
- [ ] Banco D1 criado
- [ ] Credenciais obtidas (Account ID, Database ID, API Token)
- [ ] Variáveis adicionadas no Vercel
- [ ] `wrangler.toml` criado
- [ ] Dependências instaladas (`wrangler`, `@cloudflare/workers-types`)
- [ ] Cliente D1 criado em `src/lib/d1-client.ts`
- [ ] Dados exportados do PostgreSQL
- [ ] Dados convertidos para SQLite
- [ ] Dados importados no D1

---

## 🆘 Troubleshooting

### Erro: "D1 credentials not configured"
- Verifique se as variáveis estão no Vercel
- Redeploy após adicionar variáveis

### Erro: "Unauthorized" ao acessar D1
- Verifique se o API Token está correto
- Confirme que o token tem permissão para D1

### Erro: "Database not found"
- Verifique o Database ID
- Confirme que o banco foi criado no Cloudflare

### Dados não aparecem após importação
- Verifique se a importação completou sem erros
- Teste com query simples: `SELECT COUNT(*) FROM users;`

---

## 📚 Próximos Passos

1. **Fase 4**: Migrar dados do PostgreSQL para D1
2. **Fase 5**: Adaptar código para usar D1 (Drizzle ou SQL direto)
3. **Fase 6**: Testar autenticação, pagamentos e funcionalidades
4. **Fase 7**: Desativar PostgreSQL e usar D1 em produção

---

## 🔗 Referências

- [Cloudflare D1 Docs](https://developers.cloudflare.com/d1/)
- [D1 REST API](https://developers.cloudflare.com/api/resources/d1/)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)
- [Drizzle ORM](https://orm.drizzle.team/)

