# Melhorias Finais nos Alertas de Vencimento

## Data: 14/01/2026

## Melhorias Implementadas

### 1. ✅ Agrupamento de Compras por Cartão de Crédito

**Problema**: Lista de vencimentos ficava muito extensa com todas as compras individuais do cartão.

**Solução Implementada**:
- Compras de cartão agora são agrupadas por cartão
- Mostra total da fatura e quantidade de compras
- Botão "Visualizar Compras" para expandir e ver detalhes
- Cada cartão mostra:
  - Nome do cartão
  - Total da fatura (soma de todas as compras)
  - Quantidade de compras
  - Data de vencimento
  - Lista detalhada de compras (quando expandido)

**Exemplo Visual**:
```
┌─────────────────────────────────────┐
│ 💳 Fatura Nubank                    │
│ Total: R$ 1.250,00                  │
│ 5 compras                           │
│ Vencimento: 15/01/2026              │
│                                     │
│ ▶ Visualizar Compras (5)            │
│                                     │
│ [Quando expandido:]                 │
│   - Mercado Muffato    R$ 250,00   │
│   - Posto Shell        R$ 300,00   │
│   - Netflix            R$ 50,00    │
│   - Spotify            R$ 25,00    │
│   - Amazon             R$ 625,00   │
└─────────────────────────────────────┘
```

### 2. ✅ Botão "Visualizar Vencimentos"

**Problema**: Lista muito longa de vencimentos ocupava muito espaço na tela.

**Solução Implementada**:
- Cada seção (Vencidos, Hoje, Próximos, Faturas) começa colapsada
- Mostra apenas resumo: quantidade e valor total
- Botão "▶ Visualizar Vencimentos" para expandir
- Botão "▼ Ocultar" para colapsar novamente
- Estado de expansão independente para cada seção

**Exemplo Visual**:
```
┌─────────────────────────────────────────────────┐
│ ⚠️ Vencidos (8)  Total: R$ 2.450,00             │
│                    [▶ Visualizar Vencimentos]   │
└─────────────────────────────────────────────────┘

[Quando expandido:]
┌─────────────────────────────────────────────────┐
│ ⚠️ Vencidos (8)  Total: R$ 2.450,00             │
│                    [▼ Ocultar]                  │
│                                                 │
│ 💳 Fatura Nubank - R$ 1.250,00                 │
│ 💳 Fatura Bradesco - R$ 800,00                 │
│ 💰 Luz - R$ 200,00                             │
│ 💰 Água - R$ 200,00                            │
└─────────────────────────────────────────────────┘
```

### 3. ✅ Correção da Sincronização com Google Calendar

**Problema**: Sincronização não funcionava.

**Solução Implementada**:
- Adicionados logs detalhados para debug
- Filtro de IDs para não incluir faturas de cartão (que são apenas lembretes)
- Melhor tratamento de erros com mensagens específicas
- Validação de token do Google antes de tentar sincronizar

**Logs Adicionados**:
```javascript
console.log('🔄 Sincronizando com Google Calendar...');
console.log('   IDs:', forecastIds);
console.log('   Previsões encontradas:', forecasts.length);
console.log('   Conta Google encontrada:', !!account);
console.log('   Token de acesso:', !!account?.access_token);
```

## Estrutura de Dados

### Interface DueDateAlert (Atualizada)
```typescript
interface DueDateAlert {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  dueDate: string;
  daysUntilDue?: number;
  daysOverdue?: number;
  severity: 'critical' | 'high' | 'medium';
  isCardBill?: boolean;
  creditCardId?: string;        // NOVO
  creditCardName?: string;      // NOVO
}
```

### Interface CreditCardSummary (Nova)
```typescript
interface CreditCardSummary {
  id: string;
  name: string;
  totalAmount: number;
  itemCount: number;
  dueDate: string;
  daysUntilDue?: number;
  items: DueDateAlert[];
}
```

## Lógica de Agrupamento

### Função groupCreditCardPurchases
```typescript
const groupCreditCardPurchases = (alerts: DueDateAlert[]): CreditCardSummary[] => {
  const cardMap = new Map<string, CreditCardSummary>();
  
  alerts.forEach(alert => {
    if (alert.creditCardId) {
      const existing = cardMap.get(alert.creditCardId);
      if (existing) {
        existing.totalAmount += Math.abs(alert.amount);
        existing.itemCount += 1;
        existing.items.push(alert);
      } else {
        cardMap.set(alert.creditCardId, {
          id: alert.creditCardId,
          name: alert.creditCardName || 'Cartão',
          totalAmount: Math.abs(alert.amount),
          itemCount: 1,
          dueDate: alert.dueDate,
          daysUntilDue: alert.daysUntilDue,
          items: [alert],
        });
      }
    }
  });
  
  return Array.from(cardMap.values());
};
```

## Alterações na API

### src/app/api/alerts/due-dates/route.ts

**Adicionado**:
1. Busca de informações dos cartões de crédito
2. Mapeamento de ID do cartão para nome
3. Inclusão de `creditCardId` e `creditCardName` em cada alerta

```typescript
// Buscar informações dos cartões
const cardIds = [...new Set(upcomingDueDates.map(f => f.creditCardId).filter(Boolean))];
const cards = await prisma.creditCard.findMany({
  where: { id: { in: cardIds as string[] } },
  select: { id: true, name: true }
});

const cardMap = new Map(cards.map(c => [c.id, c.name]));

// Incluir nas respostas
creditCardId: item.creditCardId || undefined,
creditCardName: item.creditCardId ? cardMap.get(item.creditCardId) : undefined,
```

## Estados de UI

### Estados Adicionados
```typescript
const [expandedSections, setExpandedSections] = React.useState<Set<string>>(new Set());
const [expandedCards, setExpandedCards] = React.useState<Set<string>>(new Set());
```

### Funções de Toggle
```typescript
const toggleSection = (section: string) => {
  setExpandedSections(prev => {
    const newSet = new Set(prev);
    if (newSet.has(section)) {
      newSet.delete(section);
    } else {
      newSet.add(section);
    }
    return newSet;
  });
};

const toggleCard = (cardId: string) => {
  setExpandedCards(prev => {
    const newSet = new Set(prev);
    if (newSet.has(cardId)) {
      newSet.delete(cardId);
    } else {
      newSet.add(cardId);
    }
    return newSet;
  });
};
```

## Benefícios

### 1. Interface Mais Limpa
- Lista inicial mostra apenas resumos
- Usuário escolhe o que quer ver em detalhes
- Menos scroll necessário

### 2. Melhor Organização
- Compras de cartão agrupadas logicamente
- Fácil ver total da fatura de cada cartão
- Detalhes disponíveis quando necessário

### 3. Performance
- Menos elementos renderizados inicialmente
- Renderização sob demanda ao expandir
- Melhor experiência em dispositivos móveis

### 4. Usabilidade
- Informação hierárquica (resumo → detalhes)
- Controle total sobre o que visualizar
- Menos sobrecarga visual

## Como Testar

### 1. Teste de Agrupamento de Cartões
1. Crie várias previsões com o mesmo cartão de crédito
2. Acesse /alerts
3. Verifique se aparecem agrupadas por cartão
4. Clique em "Visualizar Compras" para ver detalhes
5. Verifique se o total está correto

### 2. Teste de Visualizar Vencimentos
1. Acesse /alerts
2. Verifique que as seções começam colapsadas
3. Clique em "▶ Visualizar Vencimentos"
4. Verifique que a lista expande
5. Clique em "▼ Ocultar"
6. Verifique que a lista colapsa

### 3. Teste de Sincronização
1. Certifique-se de estar autenticado com Google
2. Clique em "Sincronizar com Google Calendar"
3. Verifique os logs no console do navegador
4. Verifique se aparece toast de sucesso
5. Abra Google Calendar e confirme eventos criados

## Deploy

✅ Deploy realizado com sucesso
✅ URL: https://financas-neon.vercel.app/alerts
✅ Todas as melhorias estão em produção

## Próximos Passos (Sugestões)

1. **Persistir estado de expansão**: Salvar no localStorage quais seções estão expandidas
2. **Animações**: Adicionar transições suaves ao expandir/colapsar
3. **Filtros adicionais**: Filtrar por tipo (receita/despesa), categoria, cartão
4. **Exportar relatório**: Gerar PDF ou Excel com os vencimentos
5. **Notificações push**: Alertas no navegador para vencimentos próximos
