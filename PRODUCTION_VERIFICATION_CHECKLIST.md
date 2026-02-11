# ✅ CHECKLIST DE VERIFICAÇÃO - PRODUÇÃO

## Data: 10 de Fevereiro de 2026
## Objetivo: Validar integridade de dados em produção

---

## 🔍 VERIFICAÇÕES IMEDIATAS

### 1. Integridade de Transações
```sql
-- Verificar transações órfãs (sem saldo correspondente)
SELECT t.id, t.userId, t.amount, t.bankAccountId
FROM transactions t
WHERE t.bankAccountId IS NOT NULL
  AND t.status = 'completed'
  AND NOT EXISTS (
    SELECT 1 FROM bank_accounts ba 
    WHERE ba.id = t.bankAccountId
  );

-- Resultado esperado: 0 linhas
```

### 2. Integridade de Saldos
```sql
-- Verificar se saldos estão corretos
SELECT ba.id, ba.name, ba.balance,
  (SELECT SUM(amount) FROM transactions 
   WHERE bankAccountId = ba.id AND status = 'completed') as calculated_balance
FROM bank_accounts ba
WHERE ba.balance != (
  SELECT COALESCE(SUM(amount), 0) FROM transactions 
  WHERE bankAccountId = ba.id AND status = 'completed'
);

-- Resultado esperado: 0 linhas
```

### 3. Dados Órfãos
```sql
-- Verificar transações com categoria deletada
SELECT t.id, t.categoryId
FROM transactions t
WHERE t.categoryId IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM categories c 
    WHERE c.id = t.categoryId
  );

-- Resultado esperado: 0 linhas
```

### 4. Duplicação de Dados
```sql
-- Verificar transações duplicadas
SELECT description, amount, date, bankAccountId, COUNT(*) as count
FROM transactions
WHERE status = 'completed'
GROUP BY description, amount, date, bankAccountId
HAVING COUNT(*) > 1;

-- Resultado esperado: 0 linhas
```

### 5. Isolamento de Usuário
```sql
-- Verificar se há dados de um usuário acessíveis por outro
SELECT DISTINCT t1.userId, t2.userId
FROM transactions t1
JOIN transactions t2 ON t1.id = t2.id
WHERE t1.userId != t2.userId;

-- Resultado esperado: 0 linhas
```

---

## 📊 MÉTRICAS DE SAÚDE

### Transações
- [ ] Total de transações: ___________
- [ ] Transações órfãs: ___________
- [ ] Taxa de erro: ___________% (esperado: <1%)
- [ ] Tempo médio de criação: ___________ms (esperado: <100ms)

### Saldos
- [ ] Contas com saldo incorreto: ___________
- [ ] Diferença total: R$ ___________
- [ ] Contas afetadas: ___________

### Backup
- [ ] Último backup bem-sucedido: ___________
- [ ] Tamanho do backup: ___________MB
- [ ] Tempo de backup: ___________min
- [ ] Tempo de restauração: ___________min

### Performance
- [ ] Tempo de resposta API (p50): ___________ms
- [ ] Tempo de resposta API (p95): ___________ms
- [ ] Tempo de resposta API (p99): ___________ms
- [ ] Taxa de erro: ___________% (esperado: <0.1%)

---

## 🔧 TESTES DE VALIDAÇÃO

### Teste 1: Criar Transação
```bash
curl -X POST http://localhost:3000/api/transactions \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Teste",
    "amount": 100,
    "type": "income",
    "date": "2026-02-10T10:00:00Z",
    "bankAccountId": "ACCOUNT_ID"
  }'

# Esperado: Status 201, transação criada, saldo atualizado
```

### Teste 2: Validar Saldo
```bash
curl -X GET http://localhost:3000/api/bank-accounts/ACCOUNT_ID \
  -H "Authorization: Bearer TOKEN"

# Esperado: Saldo reflete a transação criada
```

### Teste 3: Backup Export
```bash
curl -X GET http://localhost:3000/api/backup/export \
  -H "Authorization: Bearer TOKEN"

# Esperado: Status 200, backup completo com checksum
```

### Teste 4: Backup Import
```bash
curl -X POST http://localhost:3000/api/backup/import \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data": { /* backup data */ },
    "clearExisting": false
  }'

# Esperado: Status 200, todos os itens importados
```

### Teste 5: Isolamento de Usuário
```bash
# Fazer login como Usuário A
curl -X GET http://localhost:3000/api/transactions \
  -H "Authorization: Bearer TOKEN_A"

# Fazer login como Usuário B
curl -X GET http://localhost:3000/api/transactions \
  -H "Authorization: Bearer TOKEN_B"

# Esperado: Cada usuário vê apenas seus dados
```

---

## 🚨 ALERTAS A MONITORAR

### Alertas Críticos
- [ ] Taxa de erro > 1%
- [ ] Transações órfãs detectadas
- [ ] Saldos inconsistentes
- [ ] Dados duplicados
- [ ] Vazamento de dados entre usuários

### Alertas Altos
- [ ] Tempo de resposta > 500ms
- [ ] Backup falhou
- [ ] Restauração falhou
- [ ] Usuário deletado ainda acessa dados

### Alertas Médios
- [ ] Tempo de resposta > 200ms
- [ ] Taxa de erro > 0.1%
- [ ] Espaço em disco < 20%

---

## 📋 AÇÕES CORRETIVAS

### Se Transações Órfãs Detectadas
1. [ ] Parar aplicação
2. [ ] Fazer backup do banco
3. [ ] Executar script de limpeza
4. [ ] Validar integridade
5. [ ] Reiniciar aplicação
6. [ ] Notificar usuários afetados

### Se Saldos Inconsistentes
1. [ ] Identificar contas afetadas
2. [ ] Calcular saldo correto
3. [ ] Atualizar saldo
4. [ ] Validar transações
5. [ ] Notificar usuários

### Se Dados Duplicados
1. [ ] Identificar duplicatas
2. [ ] Manter registro mais antigo
3. [ ] Deletar duplicatas
4. [ ] Validar integridade
5. [ ] Notificar usuários

### Se Vazamento de Dados
1. [ ] Parar aplicação imediatamente
2. [ ] Investigar causa
3. [ ] Fazer backup forense
4. [ ] Notificar usuários afetados
5. [ ] Implementar correção
6. [ ] Testar antes de reabrir

---

## 📅 CRONOGRAMA DE VERIFICAÇÃO

### Diário
- [ ] Taxa de erro
- [ ] Tempo de resposta
- [ ] Alertas críticos

### Semanal
- [ ] Integridade de transações
- [ ] Integridade de saldos
- [ ] Dados órfãos
- [ ] Duplicação

### Mensal
- [ ] Auditoria completa
- [ ] Teste de backup/restore
- [ ] Teste de isolamento
- [ ] Teste de performance

---

## 🔐 SEGURANÇA

### Acesso ao Banco
- [ ] Apenas DBA tem acesso
- [ ] Todas as queries são auditadas
- [ ] Backups são criptografados
- [ ] Logs são preservados

### Notificações
- [ ] Alertas enviados para Slack
- [ ] Alertas enviados para Email
- [ ] Alertas enviados para PagerDuty
- [ ] Logs centralizados

---

## ✅ ASSINATURA

**Verificado por**: ___________________
**Data**: ___________________
**Status**: ☐ OK ☐ COM PROBLEMAS ☐ CRÍTICO

**Observações**:
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

---

## 📞 ESCALAÇÃO

Se problemas críticos forem encontrados:
1. Notificar CTO
2. Notificar DevOps
3. Notificar Product
4. Notificar Suporte
5. Preparar comunicado para usuários

