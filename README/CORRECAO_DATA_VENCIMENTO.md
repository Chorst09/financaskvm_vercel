# Correção: Data de Vencimento nas Previsões

## Problema Identificado

As previsões não estavam salvando a data de vencimento no banco de dados, apenas no localStorage. Isso causava:
- ❌ Data de vencimento não aparecia após recarregar a página
- ❌ Alertas de vencimento não funcionavam
- ❌ Sincronização com Google Calendar não encontrava previsões

## Correções Implementadas

### 1. API de Previsões (`/api/forecasts`)

**Arquivo**: `src/app/api/forecasts/route.ts`

**Mudança no POST:**
```typescript
// ANTES
const forecast = await prisma.forecastItem.create({
  data: {
    ...data,
    userId: session.user.id,
    date: new Date(data.date)
  }
});

// DEPOIS
const forecast = await prisma.forecastItem.create({
  data: {
    ...data,
    userId: session.user.id,
    date: new Date(data.date),
    dueDate: data.dueDate ? new Date(data.dueDate) : null
  }
});
```

### 2. API de Atualização (`/api/forecasts/[id]`)

**Arquivo**: `src/app/api/forecasts/[id]/route.ts`

**Mudança no PUT:**
```typescript
// ANTES
data: {
  ...data,
  date: data.date ? new Date(data.date) : undefined
}

// DEPOIS
data: {
  ...data,
  date: data.date ? new Date(data.date) : undefined,
  dueDate: data.dueDate ? new Date(data.dueDate) : null
}
```

### 3. Hook useForecasts

**Arquivo**: `src/hooks/useForecasts.ts`

**Mudanças:**

#### addForecastItem - Agora salva no banco
```typescript
// Salvar no localStorage
setStoredForecastItems(prev => [...prev, ...newItems]);

// NOVO: Salvar no banco de dados
try {
  for (const item of newItems) {
    await fetch('/api/forecasts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
  }
  console.log(`✅ ${newItems.length} previsão(ões) salva(s) no banco`);
} catch (error) {
  console.error('Erro ao salvar previsões no banco:', error);
}
```

#### updateForecastItem - Agora atualiza no banco
```typescript
// Atualizar no localStorage
setStoredForecastItems(prev => ...);

// NOVO: Atualizar no banco de dados
try {
  await fetch(`/api/forecasts/${updatedItemData.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedItemData),
  });
  console.log('✅ Previsão atualizada no banco');
} catch (error) {
  console.error('Erro ao atualizar previsão no banco:', error);
}
```

## Resultado

Agora as previsões são salvas em **dois lugares**:

1. **localStorage** (para acesso rápido e offline)
2. **Banco de dados PostgreSQL** (para persistência e sincronização)

### Benefícios

✅ **Data de vencimento persiste** após recarregar a página
✅ **Alertas de vencimento funcionam** corretamente
✅ **Sincronização com Google Calendar** encontra as previsões
✅ **Backup automático** no banco de dados
✅ **Sincronização entre dispositivos** (se usar o mesmo login)

## Como Testar

### 1. Criar Nova Previsão com Vencimento

1. Acesse: https://www.financaszen.com.br/forecasts
2. Clique em "Adicionar Nova Previsão"
3. Preencha os dados
4. **Defina uma data de vencimento**
5. Salve

### 2. Verificar no Banco

Execute no terminal:
```bash
node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const forecasts = await prisma.forecastItem.findMany({
    where: { dueDate: { not: null } },
    select: { description: true, dueDate: true }
  });
  console.log('Previsões com vencimento:', forecasts);
  await prisma.\$disconnect();
}
check();
"
```

### 3. Verificar Alertas

1. Acesse o Dashboard: https://www.financaszen.com.br/dashboard
2. Veja o card "Alertas de Vencimento"
3. Deve mostrar as previsões com vencimento próximo

### 4. Verificar na Tabela

1. Acesse: https://www.financaszen.com.br/forecasts
2. Na tabela de previsões, veja a coluna "Vencimento"
3. Deve mostrar a data no formato dd/MM

## Migração de Dados Existentes

Se você tem previsões antigas no localStorage que não foram salvas no banco:

### Opção 1: Usar a Página de Backup

1. Acesse: https://www.financaszen.com.br/backup
2. Faça o download do backup
3. Use a página de importação para restaurar

### Opção 2: Sincronização Manual

Execute este script no console do navegador (F12):

```javascript
// Buscar previsões do localStorage
const forecasts = JSON.parse(localStorage.getItem('financasZenForecastItems') || '[]');

// Salvar cada uma no banco
for (const forecast of forecasts) {
  fetch('/api/forecasts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(forecast)
  }).then(r => console.log('Salvo:', forecast.description));
}
```

## Notas Importantes

1. **Compatibilidade**: O sistema continua funcionando com localStorage para compatibilidade
2. **Performance**: O localStorage é usado como cache para acesso rápido
3. **Sincronização**: Ao recarregar a página, se o localStorage estiver vazio, os dados são carregados do banco
4. **Backup**: Sempre faça backup regular dos dados

## Próximas Melhorias

- [ ] Sincronização bidirecional automática
- [ ] Detecção de conflitos entre localStorage e banco
- [ ] Modo offline com sincronização posterior
- [ ] Notificações de vencimento por email
