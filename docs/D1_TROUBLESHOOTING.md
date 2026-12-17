# Troubleshooting: Cloudflare D1 + Vercel

## 🔍 Problemas Comuns e Soluções

### 1. Erro: "D1 credentials not configured"

**Causa:** Variáveis de ambiente não estão definidas.

**Solução:**
```bash
# Verifique se as variáveis estão no Vercel
# Settings → Environment Variables

# Variáveis necessárias:
- CLOUDFLARE_ACCOUNT_ID
- CLOUDFLARE_D1_DATABASE_ID
- CLOUDFLARE_D1_API_TOKEN

# Após adicionar, redeploy:
vercel deploy --prod
```

---

### 2. Erro: "Unauthorized" ao acessar D1

**Causa:** API Token inválido ou expirado.

**Solução:**
```bash
# 1. Verifique o token no Cloudflare
# My Profile → API Tokens

# 2. Se expirou, crie um novo:
# - Clique em "Create Token"
# - Use template "Edit Cloudflare Workers"
# - Permissões: Account.D1 Database (Edit)

# 3. Atualize no Vercel:
# Settings → Environment Variables → CLOUDFLARE_D1_API_TOKEN

# 4. Redeploy
vercel deploy --prod
```

---

### 3. Erro: "Database not found"

**Causa:** Database ID incorreto ou banco foi deletado.

**Solução:**
```bash
# 1. Verifique o Database ID no Cloudflare
# Workers & Pages → D1 → Seu banco

# 2. Copie o ID correto

# 3. Atualize no Vercel:
# Settings → Environment Variables → CLOUDFLARE_D1_DATABASE_ID

# 4. Atualize também em wrangler.toml:
# database_id = "seu_id_correto"

# 5. Redeploy
vercel deploy --prod
```

---

### 4. Erro: "Query failed" ou "Syntax error"

**Causa:** SQL incompatível com SQLite.

**Solução:**

Verifique se está usando sintaxe PostgreSQL:

```sql
❌ ERRADO (PostgreSQL):
SELECT * FROM users WHERE id = ANY(ARRAY[1,2,3]);
SELECT * FROM users WHERE data @> '{"key": "value"}'::jsonb;

✅ CORRETO (SQLite):
SELECT * FROM users WHERE id IN (1,2,3);
SELECT * FROM users WHERE json_extract(data, '$.key') = 'value';
```

---

### 5. Dados não aparecem após importação

**Causa:** Importação incompleta ou erro silencioso.

**Solução:**
```bash
# 1. Teste com query simples
curl -X POST https://api.cloudflare.com/client/v4/accounts/YOUR_ACCOUNT_ID/d1/database/YOUR_DATABASE_ID/query \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT COUNT(*) as count FROM users;"}'

# 2. Se retornar 0, reimporte os dados
# 3. Verifique se as tabelas foram criadas
curl -X POST https://api.cloudflare.com/client/v4/accounts/YOUR_ACCOUNT_ID/d1/database/YOUR_DATABASE_ID/query \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT name FROM sqlite_master WHERE type='"'"'table'"'"';"}'
```

---

### 6. Erro: "CORS" ao acessar D1 do frontend

**Causa:** Requisições diretas do navegador não são permitidas.

**Solução:**

Sempre acesse D1 através de uma rota API:

```typescript
// ❌ ERRADO (no frontend)
const response = await fetch('https://api.cloudflare.com/...', {
  headers: { 'Authorization': `Bearer ${token}` }
});

// ✅ CORRETO (rota API)
// pages/api/users.ts
import { queryD1All } from '@/lib/d1-client';

export default async function handler(req, res) {
  const users = await queryD1All('SELECT * FROM users');
  res.json(users);
}

// Frontend chama a rota API
const response = await fetch('/api/users');
```

---

### 7. Erro: "Rate limit exceeded"

**Causa:** Muitas requisições simultâneas.

**Solução:**
```typescript
// Implemente retry com backoff exponencial
async function queryWithRetry(sql: string, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await queryD1(sql);
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      
      // Espera: 1s, 2s, 4s
      const delay = Math.pow(2, i) * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}
```

---

### 8. Erro: "Connection timeout"

**Causa:** Rede lenta ou D1 indisponível.

**Solução:**
```typescript
// Aumente o timeout
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s

try {
  const response = await fetch(url, {
    signal: controller.signal,
    // ... outras opções
  });
} finally {
  clearTimeout(timeoutId);
}
```

---

### 9. Erro: "Invalid token format"

**Causa:** Token copiado incorretamente ou com espaços.

**Solução:**
```bash
# 1. Copie o token novamente do Cloudflare
# 2. Certifique-se de não incluir espaços
# 3. Atualize no Vercel
# 4. Redeploy

# Para testar localmente:
export CLOUDFLARE_D1_API_TOKEN="seu_token_aqui"
npm run dev
```

---

### 10. Erro: "Schema mismatch"

**Causa:** Estrutura do banco diferente do esperado.

**Solução:**
```bash
# 1. Verifique o schema atual
curl -X POST https://api.cloudflare.com/client/v4/accounts/YOUR_ACCOUNT_ID/d1/database/YOUR_DATABASE_ID/query \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT sql FROM sqlite_master WHERE type='"'"'table'"'"';"}'

# 2. Compare com seu schema esperado
# 3. Se necessário, recrie as tabelas
# 4. Reimporte os dados
```

---

## 🧪 Testes de Diagnóstico

### Teste 1: Verificar Credenciais

```bash
# Crie um arquivo test-d1.sh
#!/bin/bash

ACCOUNT_ID="$CLOUDFLARE_ACCOUNT_ID"
DATABASE_ID="$CLOUDFLARE_D1_DATABASE_ID"
API_TOKEN="$CLOUDFLARE_D1_API_TOKEN"

echo "Testando credenciais D1..."
echo "Account ID: ${ACCOUNT_ID:0:10}..."
echo "Database ID: ${DATABASE_ID:0:10}..."
echo "API Token: ${API_TOKEN:0:10}..."

# Teste simples
curl -X POST https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/d1/database/$DATABASE_ID/query \
  -H "Authorization: Bearer $API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT 1 as test;"}'
```

### Teste 2: Verificar Tabelas

```typescript
// pages/api/debug/tables.ts
import { queryD1All } from '@/lib/d1-client';

export default async function handler(req, res) {
  try {
    const tables = await queryD1All(
      "SELECT name FROM sqlite_master WHERE type='table';"
    );
    res.json({ success: true, tables });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}
```

### Teste 3: Verificar Dados

```typescript
// pages/api/debug/count.ts
import { queryD1One } from '@/lib/d1-client';

export default async function handler(req, res) {
  try {
    const result = await queryD1One('SELECT COUNT(*) as count FROM users;');
    res.json({ success: true, userCount: result?.count || 0 });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}
```

---

## 📊 Monitoramento

### Verificar Uso do D1

```bash
# Via Cloudflare Dashboard
# Workers & Pages → D1 → Seu banco → Analytics

# Métricas disponíveis:
- Queries por dia
- Tempo médio de resposta
- Erros
- Armazenamento usado
```

### Logs de Erro

```bash
# Verifique logs no Vercel
# Deployments → Seu deploy → Logs

# Procure por:
- "D1 credentials not configured"
- "Unauthorized"
- "Query failed"
```

---

## 🔧 Ferramentas Úteis

### Wrangler CLI

```bash
# Instalar
npm install -g wrangler

# Listar bancos
wrangler d1 list

# Executar query
wrangler d1 execute financas-zen --command "SELECT * FROM users LIMIT 1;"

# Importar arquivo SQL
wrangler d1 execute financas-zen --file=schema.sql

# Backup
wrangler d1 backup create financas-zen
```

### Cloudflare Dashboard

- URL: https://dash.cloudflare.com
- Seção: Workers & Pages → D1
- Recursos: Query editor, Analytics, Backups

### Ferramentas Externas

- [DBeaver](https://dbeaver.io/) - GUI para gerenciar bancos
- [SQLite Browser](https://sqlitebrowser.org/) - Visualizar arquivos .db
- [Postman](https://www.postman.com/) - Testar API D1

---

## 📞 Suporte

Se o problema persistir:

1. Verifique a [documentação oficial do D1](https://developers.cloudflare.com/d1/)
2. Consulte o [status do Cloudflare](https://www.cloudflarestatus.com/)
3. Abra um ticket no [Cloudflare Support](https://support.cloudflare.com/)

