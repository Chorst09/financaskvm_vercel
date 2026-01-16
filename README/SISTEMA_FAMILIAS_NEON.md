# 🐘 Sistema de Famílias - Instruções para Neon PostgreSQL

## 📋 Pré-requisitos

- Conta no [Neon](https://neon.tech)
- Projeto Neon configurado
- `DATABASE_URL` no `.env`

---

## 🚀 Aplicando a Migration no Neon

### 1. Backup do Banco (IMPORTANTE!)

```bash
# Instalar pg_dump se não tiver
# macOS: brew install postgresql

# Fazer backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql

# Verificar backup
ls -lh backup_*.sql
```

### 2. Verificar Conexão

```bash
# Testar conexão com Neon
npx prisma db pull

# Deve mostrar o schema atual
```

### 3. Aplicar Migration

```bash
# Gerar cliente Prisma com novo schema
npx prisma generate

# Aplicar migration no Neon
npx prisma migrate deploy

# Aguardar conclusão (pode levar alguns minutos)
```

**O que acontece:**
- ✅ Cria 3 novas tabelas (`families`, `family_members`, `family_invitations`)
- ✅ Adiciona coluna `familyId` em 16 tabelas existentes
- ✅ Cria família para cada usuário existente
- ✅ Preenche `familyId` automaticamente
- ✅ Atualiza índices e constraints

### 4. Validar Migration

```bash
# Executar script de validação
npx ts-node scripts/migrate-to-family-system.ts

# Deve mostrar:
# ✅ Todos os usuários têm família
# ✅ Todos os registros têm familyId
# ✅ Sem problemas de integridade
```

---

## 🔍 Verificando no Neon Console

### 1. Acessar Neon Console

1. Acesse [console.neon.tech](https://console.neon.tech)
2. Selecione seu projeto
3. Vá em "SQL Editor"

### 2. Verificar Tabelas Criadas

```sql
-- Listar todas as tabelas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Deve incluir:
-- families
-- family_members
-- family_invitations
```

### 3. Verificar Famílias Criadas

```sql
-- Ver famílias
SELECT * FROM families;

-- Ver membros
SELECT 
  fm.id,
  fm.role,
  u.name,
  u.email,
  f.name as family_name
FROM family_members fm
JOIN users u ON fm."userId" = u.id
JOIN families f ON fm."familyId" = f.id;
```

### 4. Verificar Integridade dos Dados

```sql
-- Contar transações com familyId
SELECT 
  COUNT(*) as total,
  COUNT("familyId") as com_family,
  COUNT(*) - COUNT("familyId") as sem_family
FROM transactions;

-- Deve mostrar: sem_family = 0
```

---

## ⚡ Performance no Neon

### Índices Criados

A migration cria automaticamente índices para otimizar queries:

```sql
-- Verificar índices
SELECT 
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN ('families', 'family_members', 'transactions')
ORDER BY tablename, indexname;
```

### Índices Importantes

- `family_members_familyId_userId_key` - Unique constraint
- `family_members_userId_idx` - Busca por usuário
- `family_members_familyId_role_idx` - Busca por família e papel
- `transactions_familyId_date_idx` - Queries de transações
- `bank_accounts_familyId_idx` - Queries de contas

---

## 🔧 Troubleshooting

### Problema 1: Migration Falha

**Erro:** `Migration failed to apply`

**Solução:**
```bash
# Ver status das migrations
npx prisma migrate status

# Se necessário, marcar como aplicada
npx prisma migrate resolve --applied 20260116000000_add_family_system

# Ou resetar (CUIDADO: apaga dados!)
npx prisma migrate reset
```

### Problema 2: Timeout no Neon

**Erro:** `Connection timeout`

**Solução:**
```bash
# Aumentar timeout no DATABASE_URL
DATABASE_URL="postgresql://...?connect_timeout=30"

# Ou aplicar migration em partes
# (dividir o arquivo SQL)
```

### Problema 3: Registros sem familyId

**Erro:** Alguns registros não têm `familyId`

**Solução:**
```sql
-- Identificar registros problemáticos
SELECT id, "userId" 
FROM transactions 
WHERE "familyId" IS NULL 
LIMIT 10;

-- Preencher manualmente
UPDATE transactions 
SET "familyId" = (
  SELECT "familyId" 
  FROM family_members 
  WHERE "userId" = transactions."userId" 
  LIMIT 1
)
WHERE "familyId" IS NULL;
```

### Problema 4: Usuário sem Família

**Erro:** `Usuário não pertence a nenhuma família`

**Solução:**
```sql
-- Criar família manualmente
INSERT INTO families (id, name, description, "createdAt", "updatedAt")
VALUES (
  'fam_' || gen_random_uuid()::text,
  'Minha Família',
  'Criada manualmente',
  NOW(),
  NOW()
)
RETURNING id;

-- Adicionar usuário à família (use o ID retornado acima)
INSERT INTO family_members (id, "familyId", "userId", role, "joinedAt", "createdAt", "updatedAt")
VALUES (
  'mem_' || gen_random_uuid()::text,
  'fam_...', -- ID da família criada acima
  'user_id_aqui',
  'owner',
  NOW(),
  NOW(),
  NOW()
);
```

---

## 📊 Monitoramento

### Queries Úteis

```sql
-- 1. Estatísticas por família
SELECT 
  f.name,
  COUNT(DISTINCT fm."userId") as membros,
  COUNT(DISTINCT t.id) as transacoes,
  COUNT(DISTINCT ba.id) as contas
FROM families f
LEFT JOIN family_members fm ON f.id = fm."familyId"
LEFT JOIN transactions t ON f.id = t."familyId"
LEFT JOIN bank_accounts ba ON f.id = ba."familyId"
GROUP BY f.id, f.name;

-- 2. Convites pendentes
SELECT 
  fi.email,
  f.name as familia,
  u.name as convidado_por,
  fi."expiresAt",
  fi.status
FROM family_invitations fi
JOIN families f ON fi."familyId" = f.id
JOIN users u ON fi."invitedBy" = u.id
WHERE fi.status = 'pending'
ORDER BY fi."createdAt" DESC;

-- 3. Atividade recente
SELECT 
  t.date,
  t.description,
  t.amount,
  u.name as criado_por,
  f.name as familia
FROM transactions t
JOIN users u ON t."userId" = u.id
JOIN families f ON t."familyId" = f.id
ORDER BY t.date DESC
LIMIT 20;
```

---

## 🔄 Rollback (Se Necessário)

### Opção 1: Restaurar Backup

```bash
# Restaurar do backup
psql $DATABASE_URL < backup_20260116_120000.sql

# Verificar
npx prisma db pull
```

### Opção 2: Reverter Migration

```bash
# Ver histórico
npx prisma migrate status

# Reverter última migration
npx prisma migrate resolve --rolled-back 20260116000000_add_family_system

# Aplicar migration anterior
npx prisma migrate deploy
```

---

## 🎯 Otimizações para Neon

### 1. Connection Pooling

Neon já tem pooling nativo, mas você pode otimizar:

```env
# .env
DATABASE_URL="postgresql://...?pgbouncer=true"
DIRECT_URL="postgresql://..." # Sem pooling para migrations
```

### 2. Prisma Configuration

```prisma
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL") // Para migrations
}
```

### 3. Índices Adicionais (Opcional)

Se tiver muitas queries específicas:

```sql
-- Índice para buscar transações por categoria e família
CREATE INDEX idx_transactions_family_category 
ON transactions("familyId", "categoryId");

-- Índice para buscar contas por tipo e família
CREATE INDEX idx_bank_accounts_family_type 
ON bank_accounts("familyId", "accountType");
```

---

## 📈 Limites do Neon

### Free Tier
- ✅ 0.5 GB storage (suficiente para começar)
- ✅ 1 projeto
- ✅ 10 branches
- ⚠️ Suspende após 5 minutos de inatividade

### Pro Tier (Recomendado para Produção)
- ✅ 10 GB storage
- ✅ Sem suspensão
- ✅ Backups automáticos
- ✅ Point-in-time recovery

---

## ✅ Checklist Neon

- [ ] Backup criado e verificado
- [ ] `DATABASE_URL` configurado no `.env`
- [ ] `npx prisma generate` executado
- [ ] `npx prisma migrate deploy` executado com sucesso
- [ ] Script de validação executado sem erros
- [ ] Verificado no Neon Console
- [ ] Índices criados corretamente
- [ ] Queries de teste executadas
- [ ] Performance aceitável
- [ ] Backup pós-migração criado

---

## 🆘 Suporte Neon

- [Documentação](https://neon.tech/docs)
- [Discord](https://discord.gg/neon)
- [Status](https://neonstatus.com)

---

**Última atualização:** 16/01/2026  
**Testado com:** Neon PostgreSQL 15
