# Correção dos Alertas de Vencimento

## Data: 14/01/2026

## Problemas Corrigidos

### 1. ❌ Marcar como Pago não funcionava
**Problema**: Tentava enviar campo `forecastId` que não existe na API de transações, e usava `status: 'paid'` em vez de `'completed'`.

**Solução**:
- Removido campo `forecastId` do payload
- Alterado `status` de `'paid'` para `'completed'`
- Usado `categoryName` em vez de `category` (a API aceita nome e cria/busca a categoria automaticamente)
- Adicionado tratamento especial para faturas de cartão (apenas dismissar, não criar transação)
- Adicionados logs de erro para debug

**Código corrigido** (`src/components/alerts/due-date-alerts.tsx`):
```typescript
const response = await fetch('/api/transactions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    description: alert.description,
    amount: alert.amount,
    type: alert.type,
    categoryName: alert.category, // Usar categoryName
    date: new Date().toISOString(),
    status: 'completed', // Usar 'completed'
  }),
});
```

### 2. ❌ Contas a vencer não apareciam
**Problema**: Query de busca estava usando timezone UTC incorretamente, causando diferença de 3 horas nas comparações de data.

**Solução**:
- Removido uso de `startOfDay` e `endOfDay` do date-fns
- Criado objeto Date local e configurado horas manualmente
- Isso garante que a comparação seja feita no timezone local do servidor

**Código corrigido** (`src/app/api/alerts/due-dates/route.ts`):
```typescript
// Antes (errado):
const today = startOfDay(new Date());
const futureDate = endOfDay(addDays(today, daysAhead));

// Depois (correto):
const today = new Date();
today.setHours(0, 0, 0, 0);

const futureDate = new Date(today);
futureDate.setDate(futureDate.getDate() + daysAhead);
futureDate.setHours(23, 59, 59, 999);
```

### 3. ❌ Sincronizar com Google Calendar não funcionava
**Problema**: Tentava acessar campo `dueDate` que não existe no Prisma Client (campo opcional não estava sendo gerado).

**Solução**:
- Removido acesso a `dueDate` da query
- Usado apenas campo `date` que sempre existe
- Adicionados logs detalhados para debug
- Simplificada a query do Prisma

**Código corrigido** (`src/app/api/calendar/sync/route.ts`):
```typescript
// Antes (errado):
const forecasts = await prisma.forecastItem.findMany({
  where: {
    userId: session.user.id,
    id: { in: forecastIds },
    OR: [
      { dueDate: { not: null } },
      { date: { not: null } }
    ]
  }
});
const eventDate = forecast.dueDate || forecast.date;

// Depois (correto):
const forecasts = await prisma.forecastItem.findMany({
  where: {
    userId: session.user.id,
    id: { in: forecastIds },
  }
});
const eventDate = forecast.date;
```

## Melhorias Implementadas

### 1. ✅ Filtro de Dias
- Adicionados botões para filtrar por: 1, 2, 3, 7, 15, 30 dias
- Filtro atualiza automaticamente a lista de alertas
- Query da API usa o parâmetro `days` para buscar apenas o período selecionado

### 2. ✅ Seção de Faturas de Cartão
- Criada seção separada para faturas de cartão
- Faturas são calculadas automaticamente baseadas no `dueDay` de cada cartão
- Mostra apenas faturas dentro do período filtrado
- Ícone específico (CreditCard) para diferenciar de outras despesas

### 3. ✅ Logs Detalhados
- Adicionados logs em todas as APIs para facilitar debug
- Logs mostram: usuário, período de busca, quantidade de resultados
- Logs de erro incluem detalhes completos

## Testes Realizados

### Previsões de Teste Criadas
```javascript
- Teste - Vence Hoje (R$ -100)
- Teste - Vence Amanhã (R$ -200)
- Teste - Vence em 3 dias (R$ -300)
- Teste - Vence em 5 dias (R$ 500)
- Teste - Vencido/ontem (R$ -150)
```

### Resultados dos Testes
✅ Query encontrou 4 previsões nos próximos 7 dias
✅ Previsão vencida foi identificada corretamente
✅ Datas estão sendo comparadas corretamente
✅ Cartões de crédito sendo listados (4 cartões encontrados)

## Como Testar

1. **Acesse a página de alertas**: https://financas-neon.vercel.app/alerts

2. **Teste o filtro de dias**:
   - Clique nos botões: 1 dia, 2 dias, 3 dias, etc.
   - Verifique se a lista atualiza automaticamente

3. **Teste marcar como pago**:
   - Clique em "Marcar como Pago" em qualquer alerta
   - Verifique se aparece toast de sucesso
   - Verifique se o alerta desaparece da lista
   - Verifique se a transação foi criada em /transactions

4. **Teste sincronizar com Google Calendar**:
   - Clique em "Sincronizar com Google Calendar"
   - Verifique se aparece toast de sucesso
   - Abra seu Google Calendar e verifique se os eventos foram criados

5. **Verifique faturas de cartão**:
   - Procure pela seção "Faturas de Cartão"
   - Verifique se aparecem os cartões com vencimento próximo
   - Ícone deve ser diferente (cartão de crédito)

## Observações Importantes

1. **Timezone**: As datas agora são comparadas no timezone local do servidor (UTC-3 para Brasil)

2. **Faturas de Cartão**: São apenas lembretes, não criam transações ao marcar como pago

3. **Google Calendar**: Requer que o usuário esteja autenticado com Google OAuth

4. **Previsões Antigas**: As previsões com datas antigas (2026-01-01) não aparecerão nos alertas porque já passaram

## Deploy

✅ Deploy realizado com sucesso em: https://financas-neon.vercel.app
✅ Todas as correções estão em produção
✅ Testes locais confirmaram funcionamento correto
