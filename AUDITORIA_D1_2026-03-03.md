# Auditoria D1 - Finanças Zen

Data da auditoria: 2026-03-03 (UTC)
Escopo: `src/app/api`, `src/lib`, `prisma/schema.prisma`, estado real do banco Cloudflare D1

## Resumo Executivo

- Status atual: **NÃO está 100% D1**.
- O sistema está **híbrido** (D1 + Prisma/PostgreSQL).
- Gravação em D1 hoje está funcional para:
  - autenticação (`/api/auth/[...nextauth]` via `auth-d1`)
  - checagem de acesso (`/api/user/check-access`)
  - administração de usuários (`/api/admin/users` e `/api/admin/users/[id]`)
- Demais módulos principais ainda gravam/lêem via Prisma.

## Métricas Objetivas do Código

Fonte: `tools/audit-d1-coverage.sh`

- Total de rotas API: **114**
- Rotas importando Prisma: **94**
- Rotas importando auth antigo (`@/lib/auth`): **86**
- Rotas importando auth D1 (`@/lib/auth-d1`): **4**
- Arquivos com operações de escrita via Prisma: **74**
- Arquivos com queries D1: **7**

Rotas em auth-d1 hoje:
- `src/app/api/auth/[...nextauth]/route.ts`
- `src/app/api/user/check-access/route.ts`
- `src/app/api/admin/users/route.ts`
- `src/app/api/admin/users/[id]/route.ts`

## Estado Real do Banco D1 (Cloudflare)

Tabelas encontradas:
- `_cf_KV`
- `accounts`
- `bank_accounts`
- `categories`
- `families`
- `family_members`
- `financial_goals`
- `forecast_items`
- `license_plans`
- `licenses`
- `sessions`
- `transactions`
- `users`
- `vehicle_expenses`
- `vehicles`

Contagem atual de registros (principais):
- `users`: **1**
- Demais tabelas de negócio: **0**

## Modelos Prisma Referenciados no Código (API + LIB)

- `account`
- `bankAccount`
- `category`
- `creditCard`
- `financialGoal`
- `financialGoalContribution`
- `financialPlan`
- `financialPlanBudget`
- `forecastItem`
- `investment`
- `license`
- `licensePlan`
- `material`
- `renovation`
- `renovationExpense`
- `scheduledMaintenance`
- `sharedAccess`
- `simulatedRoute`
- `supplier`
- `transaction`
- `travel`
- `user`
- `vehicle`
- `vehicleExpense`

## Lacunas para 100% D1

1. **Camada de persistência**
- A maior parte das rotas usa `prisma.*`.
- Para 100% D1, essas operações precisam migrar para `queryD1/executeD1` (ou camada repositório equivalente).

2. **Autorização/sessão inconsistente**
- Muitas rotas ainda usam `authOptions` de `@/lib/auth` (stack antiga).
- Precisam ser padronizadas para `@/lib/auth-d1`.

3. **Paridade de schema**
- O D1 atual não cobre todo o domínio em uso no backend (ex.: entidades de cartões, investimentos, reformas, fornecedores, etc. são usadas por API Prisma e não estão validadas com dados reais no D1).

4. **Migração de dados**
- Mesmo onde a tabela existe no D1, os dados estão praticamente vazios.
- Necessário ETL de PostgreSQL/Prisma -> D1.

## O que foi corrigido durante esta fase

- Migração de `/api/admin/users` para D1 (auth + CRUD)
- Migração de `/api/admin/users/[id]` para D1 (auth + CRUD)

Commit aplicado:
- `01c9b77` - `fix(admin): migrate admin users CRUD to D1 auth and storage`

Deploy produção:
- `https://financaskvm-vercel.vercel.app/`

## Plano de Migração para 100% D1 (recomendado)

### Fase 1 (bloqueadores de autenticação/autorização)
- Padronizar TODAS as rotas para `auth-d1`.
- Remover dependência de `@/lib/auth` nas APIs.

### Fase 2 (entidades críticas de uso diário)
- Migrar APIs de: `transactions`, `bank-accounts`, `credit-cards`, `categories`, `vehicles`, `vehicle-expenses`, `forecast-items`.
- Criar testes de smoke para CRUD em D1.

### Fase 3 (admin/licenciamento)
- Migrar: `admin/licenses`, `admin/plans`, `admin/payments`, `admin/stats`, `force-update-plans`, `license-plans`.

### Fase 4 (domínios complementares)
- Migrar: `financial-goals`, `financial-plans`, `investments`, `renovations`, `suppliers`, `materials`, `shared-access`, `travel`, backups/imports.

### Fase 5 (desativação Prisma)
- Remover importações de `@/lib/prisma`.
- Remover chamadas `prisma.*`.
- Validar que toda escrita/leitura de negócio está em D1.

## Como reexecutar auditoria

```bash
bash tools/audit-d1-coverage.sh
```
