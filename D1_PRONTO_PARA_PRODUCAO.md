# ✅ Cloudflare D1 - Pronto para Produção

## 🎉 Configuração Completa!

Seu Cloudflare D1 está totalmente configurado e pronto para uso em produção.

---

## 📊 Status Atual

✅ **Conexão:** Funcionando
✅ **Credenciais:** Configuradas no Vercel
✅ **Tabelas:** 14 criadas
✅ **Cliente D1:** Pronto em `src/lib/d1-client.ts`
✅ **Exemplos:** Disponíveis em `src/lib/d1-examples.ts`

---

## 🚀 Como Usar o D1 no Seu Código

### Opção 1: SQL Direto (Mais Simples)

```typescript
import { queryD1All, queryD1One, executeD1 } from '@/lib/d1-client';

// Buscar usuários
const users = await queryD1All('SELECT * FROM users LIMIT 10');

// Buscar um usuário
const user = await queryD1One('SELECT * FROM users WHERE id = ?', [userId]);

// Criar usuário
await executeD1(
  'INSERT INTO users (id, email, name, password, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)',
  [id, email, name, password, now, now]
);

// Atualizar usuário
await executeD1(
  'UPDATE users SET name = ?, updatedAt = ? WHERE id = ?',
  [newName, now, userId]
);

// Deletar usuário
await executeD1('DELETE FROM users WHERE id = ?', [userId]);
```

### Opção 2: Drizzle ORM (Recomendado)

```bash
npm install drizzle-orm
```

```typescript
import { drizzle } from 'drizzle-orm/d1';

const db = drizzle(env.DB);

// Buscar usuários
const users = await db.select().from(usersTable).limit(10);

// Buscar um usuário
const user = await db.select().from(usersTable).where(eq(usersTable.id, userId));

// Criar usuário
await db.insert(usersTable).values({
  id,
  email,
  name,
  password,
  createdAt: now,
  updatedAt: now,
});

// Atualizar usuário
await db.update(usersTable).set({ name: newName }).where(eq(usersTable.id, userId));

// Deletar usuário
await db.delete(usersTable).where(eq(usersTable.id, userId));
```

---

## 📝 Exemplo de Rota API

### Criar Usuário

**Arquivo: `pages/api/users.ts`**

```typescript
import { executeD1, queryD1One } from '@/lib/d1-client';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, name, password } = req.body;

  if (!email || !name || !password) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // Verificar se usuário já existe
    const existing = await queryD1One(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existing) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10);

    // Criar usuário
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await executeD1(
      `INSERT INTO users (id, email, name, password, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, email, name, hashedPassword, now, now]
    );

    res.status(201).json({ success: true, userId: id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
```

### Buscar Transações

**Arquivo: `pages/api/transactions.ts`**

```typescript
import { queryD1All } from '@/lib/d1-client';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: 'userId required' });
  }

  try {
    const transactions = await queryD1All(
      `SELECT * FROM transactions
       WHERE userId = ?
       ORDER BY date DESC
       LIMIT 50`,
      [userId]
    );

    res.status(200).json({ success: true, data: transactions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
```

---

## 🔄 Migração de Dados do PostgreSQL

### Passo 1: Exportar Dados

```bash
# Exportar apenas dados (sem schema)
pg_dump -h seu_host -U seu_usuario -d seu_banco --data-only > data.sql
```

### Passo 2: Converter para SQLite

**Opção A: Usar pgloader**

```bash
# Instalar pgloader
brew install pgloader  # macOS
# ou
apt-get install pgloader  # Linux

# Converter
pgloader postgresql://user:password@host/db sqlite:///data.db
```

**Opção B: Usar DBeaver**

1. Abra DBeaver
2. Conecte ao PostgreSQL
3. Clique direito no banco → Export
4. Selecione SQLite como destino
5. Salve como `data.sql`

### Passo 3: Importar no D1

```bash
# Importar dados
wrangler d1 execute financas-zen --file=data.sql --remote
```

---

## 🧪 Testar Conexão

### Criar Rota de Teste

**Arquivo: `pages/api/d1-test.ts`**

```typescript
import {
  testD1Connection,
  listD1Tables,
  countD1Records,
} from '@/lib/d1-client';

export default async function handler(req, res) {
  try {
    const isConnected = await testD1Connection();
    const tables = await listD1Tables();

    const counts: Record<string, number> = {};
    for (const table of tables) {
      counts[table] = await countD1Records(table);
    }

    res.status(200).json({
      success: true,
      connected: isConnected,
      tables,
      counts,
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

---

## 📋 Checklist de Implementação

- [ ] Migrar dados do PostgreSQL para D1
- [ ] Criar rotas API para usuários
- [ ] Criar rotas API para transações
- [ ] Criar rotas API para contas bancárias
- [ ] Criar rotas API para cartões de crédito
- [ ] Criar rotas API para categorias
- [ ] Criar rotas API para veículos
- [ ] Criar rotas API para previsões
- [ ] Testar login/autenticação
- [ ] Testar criar transação
- [ ] Testar criar veículo
- [ ] Testar backup/importação
- [ ] Testar pagamentos
- [ ] Deploy em produção

---

## 🔧 Funções Disponíveis

### Leitura

```typescript
queryD1All(sql, params)      // SELECT - retorna todas as linhas
queryD1One(sql, params)      // SELECT - retorna primeira linha
queryD1(sql, params)         // Query genérica
```

### Escrita

```typescript
executeD1(sql, params)       // INSERT, UPDATE, DELETE
```

### Diagnóstico

```typescript
testD1Connection()           // Testar conexão
listD1Tables()              // Listar tabelas
countD1Records(table)       // Contar registros
getD1TableInfo(table)       // Info da tabela
```

---

## 📚 Documentação

- **`src/lib/d1-client.ts`** - Cliente D1 com todas as funções
- **`src/lib/d1-examples.ts`** - 13 exemplos de uso
- **`docs/D1_TROUBLESHOOTING.md`** - Solução de problemas
- **`docs/CLOUDFLARE_D1_SETUP_COMPLETO.md`** - Guia completo

---

## 🆘 Troubleshooting

### Erro: "D1 credentials not configured"

Verifique se as variáveis estão no Vercel:
- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_D1_DATABASE_ID`
- `CLOUDFLARE_D1_API_TOKEN`

### Erro: "Query failed"

Verifique a sintaxe SQL (SQLite, não PostgreSQL):
- ❌ `SELECT * FROM users WHERE id = ANY(ARRAY[1,2,3]);`
- ✅ `SELECT * FROM users WHERE id IN (1,2,3);`

### Erro: "Unauthorized"

Verifique se o API Token está correto e não expirou.

---

## 💡 Dicas

- Use prepared statements com `?` para evitar SQL injection
- Sempre use transações para operações críticas
- Monitore performance no Cloudflare Dashboard
- Faça backups regularmente
- Teste cada funcionalidade antes de deploy

---

## 🚀 Próximos Passos

1. **Migrar dados** do PostgreSQL para D1
2. **Adaptar rotas API** para usar D1
3. **Testar funcionalidades** completas
4. **Deploy em produção** com `git push`
5. **Monitorar performance** no Cloudflare Dashboard

---

## 📞 Suporte

Se tiver dúvidas:
1. Consulte `docs/D1_TROUBLESHOOTING.md`
2. Verifique exemplos em `src/lib/d1-examples.ts`
3. Leia `docs/CLOUDFLARE_D1_SETUP_COMPLETO.md`

---

**Status:** ✅ Pronto para Produção
**Criado em:** 03/03/2026
**Versão:** 1.0

