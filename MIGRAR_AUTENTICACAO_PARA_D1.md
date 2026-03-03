# 🔐 Migrar Autenticação para Cloudflare D1

## ⚠️ Problema Atual

O código está usando **Prisma + PostgreSQL**, mas você criou as tabelas no **D1 (SQLite)**. Por isso o login não funciona.

---

## ✅ Solução

Você tem 2 opções:

### Opção 1: Usar D1 com NextAuth (Recomendado)

Arquivos criados:
- `src/lib/d1-auth-adapter.ts` - Adapter para D1
- `src/lib/auth-d1.ts` - Configuração NextAuth com D1

**Passo 1:** Atualizar rota de autenticação

Edite `src/app/api/auth/[...nextauth]/route.ts`:

```typescript
import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth-d1';  // ← Mudar para auth-d1

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
```

**Passo 2:** Criar usuário admin

```bash
npx tsx SCRIPTS/create-admin-d1.ts
```

**Passo 3:** Testar login

Acesse a aplicação e faça login com as credenciais do admin.

---

### Opção 2: Manter PostgreSQL (Mais Fácil)

Se você quer manter PostgreSQL:

1. **Não use D1 ainda**
2. **Mantenha PostgreSQL em produção**
3. **Migre dados do PostgreSQL para D1 depois**

---

## 🚀 Recomendação

Use **Opção 1** (D1 com NextAuth):

1. Edite `src/app/api/auth/[...nextauth]/route.ts`
2. Mude `auth` para `auth-d1`
3. Crie admin com `npx tsx SCRIPTS/create-admin-d1.ts`
4. Teste login

---

## 📝 Passo a Passo Detalhado

### 1. Editar Rota de Autenticação

**Arquivo:** `src/app/api/auth/[...nextauth]/route.ts`

```typescript
import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth-d1';  // ← MUDAR AQUI

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
```

### 2. Criar Usuário Admin

```bash
# Opção A: Script TypeScript (Recomendado)
npx tsx SCRIPTS/create-admin-d1.ts

# Opção B: Script Bash
bash SCRIPTS/create-admin-d1.sh
```

Siga as instruções:
- Email: seu_email@example.com
- Nome: Seu Nome
- Senha: sua_senha_segura

### 3. Fazer Deploy

```bash
git add .
git commit -m "feat: migrate authentication to Cloudflare D1"
git push
```

### 4. Testar Login

Acesse sua aplicação e faça login com:
- **Email:** seu_email@example.com
- **Senha:** sua_senha_segura

---

## 🔧 Funções Disponíveis

**Adapter D1 (`src/lib/d1-auth-adapter.ts`):**

```typescript
findUserByEmail(email)           // Buscar usuário por email
findUserById(id)                 // Buscar usuário por ID
verifyPassword(password, hash)   // Verificar senha
hashPassword(password)           // Hash de senha
createUser(email, name, password) // Criar novo usuário
updateUser(id, updates)          // Atualizar usuário
deleteUser(id)                   // Deletar usuário
createSession(userId, token, expires) // Criar sessão
findSession(sessionToken)        // Buscar sessão
deleteSession(sessionToken)      // Deletar sessão
deleteExpiredSessions()          // Limpar sessões expiradas
```

---

## 🆘 Troubleshooting

### Erro: "Email ou senha inválidos"

**Causa:** Usuário não existe no D1

**Solução:**
1. Crie um novo admin: `npx tsx SCRIPTS/create-admin-d1.ts`
2. Verifique se o usuário foi criado:
   ```bash
   curl -X POST "https://api.cloudflare.com/client/v4/accounts/9359b3ca25a0035c211a8cbf3f76b851/d1/database/1505c883-afa9-4c29-a00f-f9760e80b6ce/query" \
     -H "Authorization: Bearer W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK" \
     -H "Content-Type: application/json" \
     -d '{"sql": "SELECT id, email, name, role FROM users;"}'
   ```

### Erro: "D1 credentials not configured"

**Causa:** Variáveis de ambiente não estão no Vercel

**Solução:**
1. Verifique no Vercel Dashboard
2. Settings → Environment Variables
3. Confirme que as 3 variáveis estão lá:
   - CLOUDFLARE_ACCOUNT_ID
   - CLOUDFLARE_D1_DATABASE_ID
   - CLOUDFLARE_D1_API_TOKEN

### Erro: "Query failed"

**Causa:** Problema com D1

**Solução:**
1. Verifique se as tabelas foram criadas: `bash SCRIPTS/check-d1-tables.sh`
2. Verifique se o usuário existe no D1
3. Consulte `docs/D1_TROUBLESHOOTING.md`

---

## 📚 Documentação

- `src/lib/d1-auth-adapter.ts` - Adapter D1
- `src/lib/auth-d1.ts` - Configuração NextAuth
- `CRIAR_ADMIN_D1.md` - Como criar admin
- `docs/D1_TROUBLESHOOTING.md` - Solução de problemas

---

## 💡 Dicas

- Use senhas fortes (mínimo 8 caracteres)
- Guarde as credenciais em local seguro
- Mude a senha após o primeiro login
- Crie múltiplos admins se necessário
- Monitore logs de autenticação

---

**Status:** Pronto para migrar
**Criado em:** 03/03/2026

