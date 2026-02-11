# 🚨 ROADMAP DE CORREÇÕES CRÍTICAS - INTEGRIDADE DE DADOS

## Status: EM PROGRESSO
**Última atualização**: 10 de Fevereiro de 2026

---

## ✅ FASE 1: CRÍTICO (CONCLUÍDO)

### 1. ✅ Transações em Operações Core
**Arquivo**: `src/app/api/transactions/route.ts`
**Status**: CONCLUÍDO
- [x] Envolver POST em `prisma.$transaction()`
- [x] Validar usuário antes de operação
- [x] Atualizar saldo atomicamente
- [x] Remover importação não usada

**Impacto**: Previne transações órfãs e saldos inconsistentes

### 2. ✅ Backup Import com Transações
**Arquivo**: `src/app/api/backup/import/route.ts`
**Status**: CONCLUÍDO (PARCIAL)
- [x] Envolver importação em transação única
- [x] Adicionar validação de usuário
- [x] Rastrear erros por item
- [ ] Implementar rollback automático (próxima fase)

**Impacto**: Previne restauração parcial de backups

### 3. ✅ Auditoria Completa
**Arquivo**: `DATABASE_INTEGRITY_AUDIT.md`
**Status**: CONCLUÍDO
- [x] Documentar 15 vulnerabilidades críticas
- [x] Mapear impacto de cada vulnerabilidade
- [x] Criar plano de correção

---

## 🔴 FASE 2: CRÍTICO (PRÓXIMA)

### 4. 🔴 Row-Level Locking para Atualizações Concorrentes
**Arquivo**: `src/app/api/financial-goals/[id]/contributions/route.ts`
**Prioridade**: CRÍTICA
**Risco**: Race conditions, saldos negativos

```typescript
// ANTES (INSEGURO):
const goal = await prisma.financialGoal.findUnique({ where: { id } });
if (goal.currentAmount < amount) throw Error();
await prisma.financialGoal.update({ ... });

// DEPOIS (SEGURO):
const goal = await prisma.$transaction(async (tx) => {
  const goal = await tx.$queryRaw`
    SELECT * FROM financial_goals 
    WHERE id = ${id} 
    FOR UPDATE
  `;
  if (goal.currentAmount < amount) throw Error();
  return await tx.financialGoal.update({ ... });
});
```

**Impacto**: Previne race conditions em contribuições simultâneas

### 5. 🔴 Idempotency Keys para Prevenção de Duplicatas
**Arquivo**: Todos os endpoints POST
**Prioridade**: CRÍTICA
**Risco**: Transações duplicadas, dados duplicados

```typescript
// Adicionar header de idempotency
const idempotencyKey = request.headers.get('idempotency-key');
if (!idempotencyKey) {
  return NextResponse.json({ error: 'Idempotency-Key required' }, { status: 400 });
}

// Verificar se já foi processado
const existing = await prisma.idempotencyLog.findUnique({
  where: { key: idempotencyKey }
});

if (existing) {
  return NextResponse.json(existing.response);
}

// Processar e registrar
const result = await processRequest();
await prisma.idempotencyLog.create({
  data: { key: idempotencyKey, response: result }
});
```

**Impacto**: Previne duplicação de dados em retries

### 6. 🔴 Soft Deletes para Auditoria
**Arquivo**: `prisma/schema.prisma`
**Prioridade**: CRÍTICA
**Risco**: Perda permanente de dados

```prisma
model Transaction {
  id String @id @default(cuid())
  // ... outros campos
  deletedAt DateTime? // Soft delete
  
  @@index([userId, deletedAt])
}
```

**Impacto**: Permite recuperação de dados deletados

### 7. 🔴 Validação de FK em Imports
**Arquivo**: `src/app/api/backup/import/route.ts`
**Prioridade**: CRÍTICA
**Risco**: Dados órfãos, violação de constraints

```typescript
// Validar que todas as FKs existem antes de criar
if (transaction.categoryId) {
  const category = await tx.category.findUnique({
    where: { id: transaction.categoryId }
  });
  if (!category) {
    throw new Error(`Categoria ${transaction.categoryId} não existe`);
  }
}
```

**Impacto**: Previne dados órfãos

### 8. 🔴 Checksums de Backup
**Arquivo**: `src/app/api/backup/export/route.ts`
**Prioridade**: CRÍTICA
**Risco**: Backups corrompidos não detectados

```typescript
import crypto from 'crypto';

const backup = { /* dados */ };
const checksum = crypto
  .createHash('sha256')
  .update(JSON.stringify(backup))
  .digest('hex');

return NextResponse.json({
  backup,
  checksum,
  timestamp: new Date()
});
```

**Impacto**: Detecta backups corrompidos

---

## 🟡 FASE 3: ALTO (PRÓXIMA SEMANA)

### 9. 🟡 Retry Logic com Exponential Backoff
**Arquivo**: `src/lib/api-client-backend.ts`
**Prioridade**: ALTA
**Risco**: Falhas transitórias causam perda de dados

```typescript
async function retryWithBackoff(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      const delay = Math.pow(2, i) * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}
```

**Impacto**: Recupera de falhas transitórias

### 10. 🟡 Validação de Resposta da API
**Arquivo**: `src/lib/api-client-backend.ts`
**Prioridade**: ALTA
**Risco**: Dados corrompidos aceitos

```typescript
const responseSchema = z.object({
  id: z.string(),
  userId: z.string(),
  // ... validar todos os campos
});

const validated = responseSchema.parse(response);
```

**Impacto**: Rejeita dados corrompidos

### 11. 🟡 Logging Completo de Operações
**Arquivo**: Todos os endpoints
**Prioridade**: ALTA
**Risco**: Impossível auditar o que falhou

```typescript
console.log('📝 [AUDIT] Operação:', {
  userId,
  operation: 'create_transaction',
  timestamp: new Date(),
  data: sanitizedData,
  result: 'success|failure',
  error: errorMessage
});
```

**Impacto**: Auditoria completa de operações

### 12. 🟡 Validação de Usuário em Todas as APIs
**Arquivo**: Todos os endpoints
**Prioridade**: ALTA
**Risco**: Acesso após exclusão de conta

```typescript
// Em cada endpoint
const user = await prisma.user.findUnique({
  where: { id: session.user.id }
});

if (!user || user.deletedAt) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
```

**Impacto**: Previne acesso após exclusão

### 13. 🟡 Optimistic Locking com Versões
**Arquivo**: Modelos críticos
**Prioridade**: ALTA
**Risco**: Lost updates em atualizações concorrentes

```prisma
model BankAccount {
  id String @id
  balance Float
  version Int @default(0) // Incrementar a cada update
}
```

**Impacto**: Detecta conflitos de atualização

---

## 📊 MATRIZ DE IMPACTO

| Correção | Severidade | Probabilidade | Impacto | Esforço |
|----------|-----------|---------------|--------|---------|
| Transações | CRÍTICA | ALTA | Perda de dados | 2h |
| Row-level locking | CRÍTICA | MÉDIA | Inconsistência | 3h |
| Idempotency keys | CRÍTICA | ALTA | Duplicação | 4h |
| Soft deletes | CRÍTICA | ALTA | Sem recuperação | 6h |
| FK validation | CRÍTICA | MÉDIA | Dados órfãos | 2h |
| Checksums | CRÍTICA | BAIXA | Corrupção | 1h |
| Retry logic | ALTA | ALTA | Falhas transitórias | 2h |
| Response validation | ALTA | MÉDIA | Dados corrompidos | 2h |
| Logging | ALTA | ALTA | Sem auditoria | 3h |
| User validation | ALTA | MÉDIA | Vazamento de dados | 2h |
| Optimistic locking | ALTA | MÉDIA | Lost updates | 4h |

---

## 🎯 PRÓXIMOS PASSOS

### Hoje (10 de Fevereiro)
- [x] Auditoria completa
- [x] Transações em operações core
- [x] Validação de usuário

### Amanhã (11 de Fevereiro)
- [ ] Row-level locking
- [ ] Idempotency keys
- [ ] Soft deletes

### Esta semana (12-14 de Fevereiro)
- [ ] FK validation
- [ ] Checksums
- [ ] Retry logic

### Próxima semana (17-21 de Fevereiro)
- [ ] Response validation
- [ ] Logging completo
- [ ] Optimistic locking

---

## 📋 CHECKLIST DE IMPLEMENTAÇÃO

### Transações
- [x] Transactions route
- [ ] Financial goals route
- [ ] Vehicles route
- [ ] Forecasts route
- [ ] Investments route

### Validação de Usuário
- [x] Transactions route
- [x] Backup import route
- [ ] Todos os outros endpoints

### Soft Deletes
- [ ] Adicionar campo `deletedAt` ao schema
- [ ] Atualizar queries para filtrar deletados
- [ ] Criar função de restore

### Idempotency
- [ ] Criar tabela de idempotency log
- [ ] Implementar middleware
- [ ] Testar com retries

---

## 🚨 ALERTAS CRÍTICOS

⚠️ **RISCO IMEDIATO**: Sem transações, dados podem ser perdidos
⚠️ **RISCO IMEDIATO**: Sem validação de usuário, dados podem vazar
⚠️ **RISCO IMEDIATO**: Sem soft deletes, dados deletados são permanentes

---

## 📞 CONTATO

Para dúvidas sobre implementação, consulte:
- DATABASE_INTEGRITY_AUDIT.md (análise completa)
- Commits recentes (implementações)
- Logs de produção (evidências de problemas)

