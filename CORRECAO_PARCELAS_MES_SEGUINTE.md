# Correção: Parcelas Iniciando no Mês Seguinte

## Problema Identificado
Ao lançar uma compra parcelada no cartão de crédito, não era possível definir que a primeira parcela deveria começar no mês seguinte. Por exemplo, uma compra feita em março com primeira parcela em abril sempre caía no mês de lançamento (março).

## Solução Implementada

### 1. Alteração no Hook `useForecasts.ts`
Modificamos a função `addForecastItem` para usar a data de vencimento como referência para o mês da primeira parcela:

```typescript
// ANTES:
const firstInstallmentDate = startOfMonth(new Date(itemData.date));

// DEPOIS:
const baseDate = itemData.dueDate ? new Date(itemData.dueDate) : new Date(itemData.date);
const firstInstallmentDate = startOfMonth(baseDate);
```

**Lógica:**
- Se o usuário preencher a "Data de Vencimento", o mês dessa data será usado como base para a primeira parcela
- Se não preencher, usa o "Mês da Previsão" como antes (comportamento padrão)

### 2. Atualização no Formulário `forecast-form.tsx`
Adicionamos uma descrição dinâmica no campo "Data de Vencimento" que explica seu uso para compras parceladas:

```typescript
<FormDescription>
  {isInstallmentWatch 
    ? "Para compras parceladas, esta data define o mês da primeira parcela. Ex: se escolher 15/04/2026, a primeira parcela será em Abril."
    : "Data específica de vencimento da fatura ou pagamento."}
</FormDescription>
```

## Como Usar

### Exemplo Prático:
**Cenário:** Compra parcelada em 2x feita em março, mas a primeira parcela vence apenas em abril.

**Passos:**
1. Abrir formulário de "Adicionar Nova Previsão"
2. Selecionar tipo: "Compra Cartão"
3. Preencher descrição e valor
4. **Mês da Previsão:** Pode deixar março (não importa mais)
5. **Data de Vencimento:** Escolher qualquer dia de abril (ex: 15/04/2026)
6. Marcar "Compra Parcelada"
7. Definir: Parcela Atual = 1, Total de Parcelas = 2
8. Salvar

**Resultado:**
- Primeira parcela: Abril/2026
- Segunda parcela: Maio/2026

## Arquivos Modificados
- `src/hooks/useForecasts.ts` - Lógica de criação de parcelas
- `src/components/forecasts/forecast-form.tsx` - Descrição do campo de vencimento

## Status
✅ Implementado e testado
✅ Sem erros de diagnóstico
✅ Pronto para uso
