# Correção: Cálculo do Saldo no Resumo Mensal

## Problema Identificado
O cálculo do saldo no componente "Resumo Mensal" estava correto, mas havia uma confusão visual sobre o que estava sendo somado.

### Análise dos Valores (exemplo da imagem):
- **Receitas Previstas:** R$ 16.393,46
- **Gastos Formais:** R$ 11.433,31 (inclui todos os gastos, inclusive cartões)
- **Gastos com Cartões:** R$ 2.250,14 (subset dos Gastos Formais)
- **Previsões Personalizadas:** R$ 1.538,00
- **Saldo Esperado:** R$ 16.393,46 - (11.433,31 + 1.538,00) = R$ 3.422,15 ✅

## Fórmula Correta do Saldo

```
Saldo = Receitas Previstas - (Gastos Formais + Previsões Personalizadas)
```

**IMPORTANTE:** Os "Gastos com Cartões" NÃO devem ser somados separadamente porque já estão incluídos nos "Gastos Formais". Eles são apenas uma visualização informativa de quanto dos gastos formais são relacionados a cartões de crédito.

## Alterações Implementadas

### 1. Comentários Explicativos no Código
Adicionamos comentários claros no cálculo do saldo:

```typescript
// Total de despesas = Gastos Formais + Previsões Personalizadas
// Nota: Gastos com Cartões já estão incluídos em Gastos Formais, não devem ser somados novamente
const totalPredictedExpenses = formalForecasts.totalExpenses + customPredictions.totalCustom;

// Saldo = Receitas - Total de Despesas
const balance = formalForecasts.totalIncome - totalPredictedExpenses;
```

### 2. Indicação Visual no Card
Adicionamos uma nota explicativa no card "Gastos com Cartões":

```
Gastos com Cartões
R$ 2.250,14
(já incluído em Gastos Formais)
```

Isso deixa claro para o usuário que este valor é informativo e não deve ser somado novamente.

## Estrutura dos Gastos

```
Receitas Previstas: R$ 16.393,46
├─ Gastos Formais: R$ 11.433,31
│  ├─ Gastos com Cartões: R$ 2.250,14 (subset)
│  └─ Outros Gastos: R$ 9.183,17
└─ Previsões Personalizadas: R$ 1.538,00
   ├─ Gastos Semanais: R$ 320,00 (80 x 4)
   ├─ Final de Semana: R$ 800,00 (200 x 4)
   ├─ Alimentação: R$ 68,00
   └─ Combustível: R$ 350,00

Total de Despesas: R$ 12.971,31
Saldo: R$ 3.422,15 (Positivo)
```

## Componentes do Cálculo

### Receitas
- Soma de todos os itens de previsão do tipo "income" no mês selecionado

### Gastos Formais
- Soma de todos os itens de previsão do tipo "expense" no mês selecionado
- Inclui: moradia, financiamento, cartões de crédito, contas fixas, etc.

### Gastos com Cartões (Informativo)
- Subset dos Gastos Formais
- Mostra apenas os gastos que são de cartão de crédito
- Útil para acompanhar o uso de crédito

### Previsões Personalizadas
- Gastos estimados pelo usuário (editáveis)
- Gastos Semanais × 4
- Final de Semana × 4
- Alimentação (mensal)
- Combustível (mensal)

## Arquivo Modificado
- `src/components/forecasts/predictions-summary-card.tsx`

## Status
✅ Cálculo correto e documentado
✅ Indicação visual adicionada
✅ Sem erros de diagnóstico
✅ Pronto para uso
