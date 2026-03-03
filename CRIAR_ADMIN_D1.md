# 🔐 Criar Usuário Admin no Cloudflare D1

## Opção 1: Script TypeScript (Recomendado)

```bash
npx tsx SCRIPTS/create-admin-d1.ts
```

Siga as instruções:
1. Digite o email do admin
2. Digite o nome do admin
3. Digite a senha do admin

O script vai:
- ✅ Hash da senha com bcryptjs
- ✅ Criar usuário com role "admin"
- ✅ Mostrar credenciais para login

---

## Opção 2: Script Bash

```bash
bash SCRIPTS/create-admin-d1.sh
```

⚠️ **Nota:** Este script armazena a senha em plain text. Use apenas para testes.

---

## Opção 3: Criar Manualmente via API

```bash
# Variáveis
ACCOUNT_ID="9359b3ca25a0035c211a8cbf3f76b851"
DATABASE_ID="1505c883-afa9-4c29-a00f-f9760e80b6ce"
API_TOKEN="W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK"

# Dados do admin
EMAIL="admin@example.com"
NAME="Admin"
PASSWORD="sua_senha_aqui"
ID=$(uuidgen | tr '[:upper:]' '[:lower:]')
NOW=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

# Criar usuário
curl -X POST "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/d1/database/$DATABASE_ID/query" \
  -H "Authorization: Bearer $API_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"sql\": \"INSERT INTO users (id, email, name, password, role, status, createdAt, updatedAt) VALUES ('$ID', '$EMAIL', '$NAME', '$PASSWORD', 'admin', 'active', '$NOW', '$NOW');\"}"
```

---

## Opção 4: Criar via Rota API

Crie uma rota API temporária:

**Arquivo: `pages/api/admin/create.ts`**

```typescript
import { executeD1 } from '@/lib/d1-client';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Verificar token de segurança
  const token = req.headers['x-admin-token'];
  if (token !== process.env.ADMIN_CREATION_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { email, name, password } = req.body;

  if (!email || !name || !password) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await executeD1(
      `INSERT INTO users (id, email, name, password, role, status, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, email, name, hashedPassword, 'admin', 'active', now, now]
    );

    res.status(201).json({
      success: true,
      message: 'Admin criado com sucesso',
      userId: id,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
```

Depois chame:

```bash
curl -X POST http://localhost:3000/api/admin/create \
  -H "Content-Type: application/json" \
  -H "x-admin-token: seu_token_secreto" \
  -d '{
    "email": "admin@example.com",
    "name": "Admin",
    "password": "senha_segura"
  }'
```

---

## ✅ Verificar Admin Criado

```bash
# Via API
curl -X POST "https://api.cloudflare.com/client/v4/accounts/9359b3ca25a0035c211a8cbf3f76b851/d1/database/1505c883-afa9-4c29-a00f-f9760e80b6ce/query" \
  -H "Authorization: Bearer W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK" \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT id, email, name, role FROM users WHERE role = '"'"'admin'"'"';"}'
```

---

## 🚀 Fazer Login

Após criar o admin, você pode fazer login com:

- **Email:** admin@example.com (ou o email que você criou)
- **Senha:** sua_senha_aqui (ou a senha que você criou)

---

## 💡 Dicas

- Use senhas fortes (mínimo 8 caracteres)
- Guarde as credenciais em local seguro
- Não compartilhe as credenciais
- Mude a senha após o primeiro login
- Crie múltiplos admins se necessário

---

## 🆘 Troubleshooting

### Erro: "User already exists"

O usuário com este email já existe. Use outro email.

### Erro: "Query failed"

Verifique se as credenciais D1 estão corretas.

### Erro: "Unauthorized"

Verifique se o API Token está correto.

---

**Criado em:** 03/03/2026
**Status:** Pronto para usar

