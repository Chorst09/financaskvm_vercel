# 🏠 Sistema de Famílias - Guia de Migração

## 📋 Visão Geral

Este guia explica como migrar do sistema **Single-User** para o sistema **Multi-Tenant baseado em Famílias**.

### O que mudou?

**ANTES (Single-User):**
- Cada transação pertencia a um `userId`
- Usuários não podiam compartilhar dados realmente
- Sistema `SharedAccess` apenas permitia "visualizar como outro usuário"

**DEPOIS (Multi-Tenant com Famílias):**
- Cada transação pertence a uma `familyId`
- Múltiplos usuários podem pertencer à mesma família
- Todos os membros veem e editam os mesmos dados
- `userId` mantido apenas para auditoria (quem criou)

---

## 🗂️ Estrutura do Banco de Dados

### Novas Tabelas

#### 1. `families`
Representa um grupo familiar que compartilha dados financeiros.

```sql
CREATE TABLE families (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP
);
```

#### 2. `family_members`
Relacionamento N:N entre usuários e famílias.

```sql
CREATE TABLE family_members (
  id TEXT PRIMARY KEY,
  familyId TEXT NOT NULL REFERENCES families(id),
  userId TEXT NOT NULL REFERENCES users(id),
  role TEXT DEFAULT 'member', -- owner, admin, member, viewer
  joinedAt TIMESTAMP DEFAULT NOW(),
  UNIQUE(familyId, userId)
);
```

#### 3. `family_invitations`
Convites para entrar em uma família.

```sql
CREATE TABLE family_invitations (
  id TEXT PRIMARY KEY,
  familyId TEXT NOT NULL REFERENCES families(id),
  invitedBy TEXT NOT NULL REFERENCES users(id),
  email TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  role TEXT DEFAULT 'member',
  status TEXT DEFAULT 'pending', -- pending, accepted, expired, revoked
  expiresAt TIMESTAMP NOT NULL,
  acceptedAt TIMESTAMP,
  createdAt TIMESTAMP DEFAULT NOW()
);
```

### Tabelas Atualizadas

Todas as tabelas de dados agora têm:
- `familyId` (obrigatório) - Pertence à família
- `userId` (mantido) - Quem criou (auditoria)

**Tabelas afetadas:**
- `bank_accounts`
- `credit_cards`
- `categories`
- `transactions`
- `financial_goals`
- `investments`
- `vehicles`
- `renovations`
- `travels`
- `forecast_items`
- `vehicle_expenses`
- `scheduled_maintenances`
- `suppliers`
- `materials`
- `simulated_routes`
- `renovation_expenses`

---

## 🚀 Passo a Passo da Migração

### 1. Backup do Banco de Dados

**IMPORTANTE:** Sempre faça backup antes de migrar!

```bash
# Para Neon (PostgreSQL)
pg_dump $DATABASE_URL > backup_antes_migracao.sql
```

### 2. Aplicar Migration do Prisma

```bash
# Gerar o cliente Prisma com o novo schema
npx prisma generate

# Aplicar a migration
npx prisma migrate deploy
```

A migration fará automaticamente:
- ✅ Criar tabelas `families`, `family_members`, `family_invitations`
- ✅ Criar uma família para cada usuário existente
- ✅ Adicionar cada usuário como `owner` de sua família
- ✅ Adicionar coluna `familyId` em todas as tabelas
- ✅ Preencher `familyId` baseado no `userId` existente
- ✅ Atualizar índices e constraints

### 3. Executar Script de Validação

```bash
npx ts-node scripts/migrate-to-family-system.ts
```

Este script:
- Verifica se todos os usuários têm uma família
- Cria famílias para usuários que não têm
- Valida a integridade dos dados

### 4. Testar o Sistema

1. **Login:** Faça login com um usuário existente
2. **Dados:** Verifique se todos os dados estão visíveis
3. **Convite:** Teste convidar outro usuário
4. **Aceitação:** Aceite o convite com outro usuário
5. **Compartilhamento:** Verifique se ambos veem os mesmos dados

---

## 🔐 Segurança e Permissões

### Papéis (Roles)

| Papel | Visualizar | Editar | Gerenciar | Convidar |
|-------|-----------|--------|-----------|----------|
| **owner** | ✅ | ✅ | ✅ | ✅ |
| **admin** | ✅ | ✅ | ✅ | ✅ |
| **member** | ✅ | ✅ | ❌ | ❌ |
| **viewer** | ✅ | ❌ | ❌ | ❌ |

### Proteção IDOR

O sistema garante que:
- ✅ Usuários só acessam dados de suas famílias
- ✅ Não é possível alterar IDs na URL para acessar outras famílias
- ✅ Todas as queries filtram por `familyId`

---

## 📡 APIs Criadas

### 1. Listar Famílias
```http
GET /api/families
```

Retorna todas as famílias do usuário logado.

### 2. Convidar Membro
```http
POST /api/families/invite
Content-Type: application/json

{
  "email": "esposa@example.com",
  "role": "member",
  "familyId": "opcional"
}
```

### 3. Aceitar Convite
```http
POST /api/families/accept-invite
Content-Type: application/json

{
  "token": "token_do_convite"
}
```

### 4. Listar Convites
```http
GET /api/families/invitations
```

Retorna convites enviados e recebidos.

---

## 🔄 Fluxo de Convite

### 1. Usuário A convida Usuário B

```typescript
// POST /api/families/invite
{
  "email": "usuariob@example.com",
  "role": "member"
}
```

**O que acontece:**
1. Sistema valida permissões de A
2. Gera token único
3. Cria registro em `family_invitations`
4. Envia email para B com link
5. Link expira em 48h

### 2. Usuário B aceita o convite

```typescript
// POST /api/families/accept-invite
{
  "token": "abc123..."
}
```

**O que acontece:**
1. Sistema valida token e prazo
2. Verifica se email de B corresponde ao convite
3. Cria registro em `family_members`
4. Marca convite como `accepted`
5. Envia email de confirmação para A

### 3. Ambos veem os mesmos dados

Agora A e B pertencem à mesma família e:
- ✅ Veem as mesmas transações
- ✅ Veem as mesmas contas bancárias
- ✅ Veem os mesmos cartões de crédito
- ✅ Podem editar (se tiverem permissão)

---

## 🛠️ Helpers Criados

### `family-helper.ts`

```typescript
// Obter familyId do usuário
const familyId = await getUserFamilyId(userId);

// Obter todas as famílias do usuário
const families = await getUserFamilies(userId);

// Verificar acesso a uma família
const access = await checkFamilyAccess(userId, familyId);

// Criar família padrão
const family = await createDefaultFamily(userId, userName);

// Obter familyId efetivo (com fallback)
const { familyId, access } = await getEffectiveFamilyId(userId, requestedFamilyId);

// Validar recurso (prevenir IDOR)
const isValid = await validateFamilyResource(userId, resourceFamilyId);
```

---

## 📝 Exemplo de Uso nas APIs

### Antes (Single-User)

```typescript
// GET /api/transactions
const transactions = await prisma.transaction.findMany({
  where: { userId: session.user.id }
});
```

### Depois (Multi-Tenant)

```typescript
// GET /api/transactions
const { familyId, access } = await getEffectiveFamilyId(session.user.id);

if (!access.canView) {
  return NextResponse.json({ error: 'Sem permissão' }, { status: 403 });
}

const transactions = await prisma.transaction.findMany({
  where: { familyId },
  include: {
    user: { // Mostrar quem criou
      select: { id: true, name: true, email: true }
    }
  }
});
```

---

## ⚠️ Problemas Comuns

### 1. Usuário sem família

**Sintoma:** Erro "Usuário não pertence a nenhuma família"

**Solução:**
```bash
npx ts-node scripts/migrate-to-family-system.ts
```

### 2. Dados não aparecem

**Causa:** `familyId` não foi preenchido corretamente

**Solução:**
```sql
-- Verificar registros sem familyId
SELECT COUNT(*) FROM transactions WHERE "familyId" IS NULL;

-- Preencher manualmente se necessário
UPDATE transactions 
SET "familyId" = 'fam_' || "userId" 
WHERE "familyId" IS NULL;
```

### 3. Convite não chega

**Causa:** Configuração de email

**Solução:** Verificar variáveis de ambiente:
```env
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=noreply@seudominio.com
```

---

## 🎯 Próximos Passos

Após a migração:

1. ✅ Testar fluxo completo de convite
2. ✅ Atualizar frontend para mostrar membros da família
3. ✅ Adicionar seletor de família (se usuário tiver múltiplas)
4. ✅ Implementar gerenciamento de membros (remover, alterar papel)
5. ✅ Adicionar auditoria (quem criou/editou cada registro)

---

## 📞 Suporte

Se encontrar problemas:

1. Verifique os logs do servidor
2. Execute o script de validação
3. Verifique a documentação do Neon
4. Faça rollback do backup se necessário

---

## ✅ Checklist de Migração

- [ ] Backup do banco de dados criado
- [ ] Migration do Prisma aplicada
- [ ] Script de validação executado
- [ ] Todos os usuários têm família
- [ ] Teste de login realizado
- [ ] Teste de convite realizado
- [ ] Dados visíveis corretamente
- [ ] Permissões funcionando
- [ ] Frontend atualizado (se necessário)
- [ ] Documentação atualizada

---

**Data da Migração:** 16/01/2026  
**Versão:** 2.0.0 - Sistema de Famílias
