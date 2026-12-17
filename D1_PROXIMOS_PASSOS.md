# 🚀 Próximos Passos: Cloudflare D1 Configurado

## ✅ O Que Foi Feito

- ✅ Credenciais D1 configuradas
- ✅ `wrangler.toml` criado com suas credenciais
- ✅ Cliente D1 criado (`src/lib/d1-client.ts`)
- ✅ Exemplos de uso criados (`src/lib/d1-examples.ts`)
- ✅ Guia de variáveis Vercel criado

---

## 📋 Próximos Passos (Ordem)

### 1️⃣ Adicionar Variáveis no Vercel (5 min)

**Arquivo:** `D1_ADICIONAR_VARIAVEIS_VERCEL.md`

Siga o guia para adicionar as 3 variáveis:
- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_D1_DATABASE_ID`
- `CLOUDFLARE_D1_API_TOKEN`

### 2️⃣ Redeploy no Vercel (5 min)

```bash
git add .
git commit -m "feat: configure Cloudflare D1 credentials"
git push
```

Vercel fará deploy automaticamente.

### 3️⃣ Testar Conexão (10 min)

Crie uma rota API para testar:

**Arquivo: `pages/api/d1-test.ts`**

```typescript
import { testD1Connection, listD1Tables } from '@/lib/d1-client';

export default async function handler(req, res) {
  try {
    const isConnected = await testD1Connection();
    const tables = await listD1Tables();

    res.status(200).json({
      success: true,
      connected: isConnected,
      tables,
      message: 'D1 está funcionando!',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}
```

Acesse: `https://seu-app.vercel.app/api/d1-test`

### 4️⃣ Criar Schema D1 (30 min)

Você precisa criar as tabelas no D1. Opções:

**Opção A: Via Wrangler CLI**

```bash
# Criar arquivo SQL com schema
cat > schema.sql << 'EOF'
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  password TEXT,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  description TEXT,
  amount REAL,
  type TEXT,
  date TEXT,
  status TEXT DEFAULT 'completed',
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
  updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id)
);
EOF

# Executar no D1
wrangler d1 execute financas-zen --file=schema.sql --remote
```

**Opção B: Via API D1**

Use a função `executeD1()` em uma rota API para criar tabelas.

### 5️⃣ Migrar Dados do PostgreSQL (1-2 horas)

**Arquivo:** `docs/CLOUDFLARE_D1_SETUP_COMPLETO.md` (Fase 5)

1. Exportar dados do PostgreSQL
2. Converter para SQLite
3. Importar no D1

### 6️⃣ Adaptar Código (2-4 horas)

Você tem 2 opções:

**Opção A: Usar Drizzle ORM (Recomendado)**

```bash
npm install drizzle-orm
```

Crie schema Drizzle e adapte rotas API.

**Opção B: Usar SQL Direto**

Use as funções em `src/lib/d1-client.ts`:
- `queryD1All()` - SELECT
- `queryD1One()` - SELECT com 1 resultado
- `executeD1()` - INSERT, UPDATE, DELETE

### 7️⃣ Testar Funcionalidades (2-4 horas)

Teste cada funcionalidade:
- ✅ Login/Autenticação
- ✅ Criar usuário
- ✅ Criar transação
- ✅ Criar veículo
- ✅ Backup/Importação
- ✅ Pagamentos

### 8️⃣ Deploy em Produção (30 min)

```bash
git add .
git commit -m "feat: migrate to Cloudflare D1"
git push
```

---

## 📚 Documentação Relevante

| Fase | Arquivo | Tempo |
|------|---------|-------|
| 1-2 | `D1_ADICIONAR_VARIAVEIS_VERCEL.md` | 10 min |
| 3 | Testar conexão (rota API) | 10 min |
| 4 | `docs/CLOUDFLARE_D1_SETUP_COMPLETO.md` (Fase 4) | 30 min |
| 5 | `docs/CLOUDFLARE_D1_SETUP_COMPLETO.md` (Fase 5) | 1-2 h |
| 6 | `docs/CLOUDFLARE_D1_SETUP_COMPLETO.md` (Fase 6) | 2-4 h |
| 7 | Testes | 2-4 h |
| 8 | Deploy | 30 min |

---

## 🔧 Arquivos Criados

```
✅ wrangler.toml                    - Configuração Wrangler
✅ src/lib/d1-client.ts             - Cliente D1
✅ src/lib/d1-examples.ts           - Exemplos de uso
✅ D1_ADICIONAR_VARIAVEIS_VERCEL.md - Guia de variáveis
✅ D1_PROXIMOS_PASSOS.md            - Este arquivo
```

---

## 💡 Dicas

- Comece testando a conexão antes de migrar dados
- Mantenha PostgreSQL como fallback durante a transição
- Teste cada funcionalidade após adaptar o código
- Consulte `docs/D1_TROUBLESHOOTING.md` se tiver erros

---

## 🆘 Troubleshooting

Se encontrar erro:

1. Verifique se as variáveis foram adicionadas no Vercel
2. Confirme que o redeploy foi concluído
3. Consulte `docs/D1_TROUBLESHOOTING.md`
4. Teste a conexão com a rota API

---

## ⏱️ Timeline Estimada

- **Hoje:** Adicionar variáveis + testar conexão (15 min)
- **Amanhã:** Criar schema + migrar dados (2-3 h)
- **Esta semana:** Adaptar código + testar (4-8 h)
- **Próxima semana:** Deploy em produção

---

**Criado em:** 03/03/2026
**Status:** Pronto para próximos passos

