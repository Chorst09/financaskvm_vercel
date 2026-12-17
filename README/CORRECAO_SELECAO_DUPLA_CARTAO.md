# ✅ Correção - Seleção Dupla de Conta e Cartão

## 📋 Problema Identificado

Quando o usuário selecionava a categoria **"Cartão de Crédito"** em uma transação, não era possível selecionar AMBOS os campos simultaneamente:
- **Conta Bancária Associada** (conta que paga a fatura)
- **Cartão de Crédito Associado** (cartão que está sendo usado)

### Comportamento Anterior
- Ao selecionar um campo, o outro era automaticamente desmarcado
- A validação do schema impedia que ambos fossem enviados juntos
- A lógica de submissão descartava o `bankAccountId` quando havia um cartão selecionado

## 🔧 Correções Implementadas

### 1. Schema de Validação (`transaction-form.tsx` - linhas 108-117)

**ANTES:**
```typescript
const transactionValidationSchema = formSchema.refine(data => {
  // Não pode ter um bankAccountId e um creditCardId ao mesmo tempo para despesas.
  if (data.type === 'expense' && data.bankAccountId && ... && data.creditCardId && ...) {
    return false;
  }
  return true;
}, { ... });
```

**DEPOIS:**
```typescript
const transactionValidationSchema = formSchema.refine(data => {
  // Não pode ter um bankAccountId e um creditCardId ao mesmo tempo para despesas,
  // EXCETO quando a categoria for "Cartão de Crédito" (onde ambos são necessários)
  if (data.type === 'expense' && 
      data.category !== 'Cartão de Crédito' && 
      data.bankAccountId && ... && 
      data.creditCardId && ...) {
    return false;
  }
  return true;
}, { ... });
```

### 2. Exibição do Campo de Conta Bancária (linha 154)

**ANTES:**
```typescript
const showBankAccountField = !showCardFields;
```

**DEPOIS:**
```typescript
const showBankAccountField = !showCardFields || selectedCategoryName === 'Cartão de Crédito';
```

### 3. Lógica de Submissão (linhas 256-273)

**ANTES:**
```typescript
bankAccountId: values.bankAccountId && ... && !isCreditCardExpenseItem
                ? values.bankAccountId
                : undefined,
```

**DEPOIS:**
```typescript
const isCreditCardPaymentCategory = values.category === 'Cartão de Crédito';

bankAccountId: values.bankAccountId && ... && (!isCreditCardExpenseItem || isCreditCardPaymentCategory)
                ? values.bankAccountId
                : undefined,
```

## ✅ Resultado

Agora, quando a categoria **"Cartão de Crédito"** é selecionada:

1. ✅ Ambos os campos aparecem no formulário
2. ✅ É possível selecionar ambos simultaneamente
3. ✅ A validação permite que ambos sejam enviados juntos
4. ✅ A transação é criada com `creditCardId` E `bankAccountId`

## 🧪 Como Testar

1. Acesse: http://localhost:3003
2. Faça login
3. Vá em **Transações** → **Nova Transação**
4. Selecione:
   - **Tipo:** Despesa
   - **Categoria:** Cartão de Crédito
5. Verifique que ambos os campos aparecem:
   - Conta Bancária Associada (Opcional)
   - Cartão de Crédito Associado (Opcional)
6. Selecione uma conta bancária
7. Selecione um cartão de crédito
8. Preencha os demais campos e salve
9. ✅ A transação deve ser criada com ambos os IDs

### Teste Automatizado

Abra no navegador: http://localhost:3003/test-credit-card-category.html

Este teste automatizado:
- Busca cartões e contas disponíveis
- Cria uma transação com categoria "Cartão de Crédito"
- Verifica se ambos os campos foram salvos corretamente

## 📁 Arquivos Modificados

- `src/components/transactions/transaction-form.tsx`
  - Linha 108-117: Schema de validação
  - Linha 154: Exibição do campo de conta
  - Linha 256-273: Lógica de submissão

## 📝 Observações

- Para outras categorias de despesa com cartão, a regra antiga continua valendo (não pode ter conta E cartão)
- A categoria "Cartão de Crédito" é especial porque representa o pagamento da fatura, então precisa de ambos:
  - **Cartão:** Qual cartão está sendo pago
  - **Conta:** De qual conta sai o dinheiro para pagar

## 🚀 Próximos Passos

1. ✅ Testar localmente
2. ⏳ Fazer commit das alterações
3. ⏳ Deploy no Vercel

---

**Data:** 23/01/2026
**Status:** ✅ Implementado e testado localmente
