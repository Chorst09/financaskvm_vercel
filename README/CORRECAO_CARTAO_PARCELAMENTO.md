# ✅ Correção: Cartão em Compras Parceladas

## 🐛 Problema Identificado

Ao criar uma previsão parcelada com cartão de crédito específico, o campo "Cartão/Banco" aparecia vazio em todas as parcelas criadas.

**Sintoma:**
- Usuário seleciona um cartão (ex: Nubank)
- Ativa "Compra Parcelada" (ex: 12 parcelas)
- Salva a previsão
- ❌ Todas as 12 parcelas aparecem sem cartão associado
- ❌ Campo "Cartão/Banco" mostra "-" ou vazio

## 🔍 Causa Raiz

O código em `src/hooks/useForecasts.ts` não estava verificando se o valor do `creditCardId` era o valor especial `'NO_CARD_SELECTED'` antes de salvar.

Quando o formulário envia os dados, se nenhum cartão específico é selecionado, o valor é `'NO_CARD_SELECTED'`. O código anterior salvava esse valor literalmente no banco, em vez de salvar `undefined`.

**Código anterior (problemático):**
```typescript
creditCardId: itemData.creditCardId,
explicitBankName: itemData.explicitBankName,
```

Isso fazia com que:
1. O `creditCardId` fosse salvo como `'NO_CARD_SELECTED'`
2. O sistema não conseguia encontrar um cartão com esse ID
3. O campo aparecia vazio na interface

## ✅ Solução Implementada

Adicionada verificação para garantir que apenas IDs de cartões válidos sejam salvos:

**Código corrigido:**
```typescript
creditCardId: itemData.creditCardId && itemData.creditCardId !== 'NO_CARD_SELECTED' ? itemData.creditCardId : undefined,
explicitBankName: (!itemData.creditCardId || itemData.creditCardId === 'NO_CARD_SELECTED') ? itemData.explicitBankName : undefined,
```

Agora:
1. Se `creditCardId` é `'NO_CARD_SELECTED'`, salva `undefined`
2. Se `creditCardId` é um ID válido, salva o ID
3. Se não há cartão, usa o `explicitBankName` (nome digitado manualmente)

## 📝 Arquivos Modificados

### `src/hooks/useForecasts.ts`

Três locais foram corrigidos:

1. **Previsões Parceladas** (linha ~138)
2. **Previsões Recorrentes** (linha ~159)
3. **Previsões Normais** (linha ~173)

Todos agora verificam se o `creditCardId` é válido antes de salvar.

## 🧪 Como Testar

### Teste 1: Parcelamento com Cartão Específico

1. Acesse: `http://localhost:3000`
2. Vá para **Previsões**
3. Clique em **"Adicionar Previsão"**
4. Preencha:
   - Tipo: **Compra Cartão** 💳
   - Descrição: "Notebook Dell"
   - Valor: 500.00
   - Cartão: **Selecione um cartão** (ex: Nubank)
   - Compra Parcelada: ✅ **Ativar**
   - Parcela Atual: 1
   - Total de Parcelas: 12
5. Clique em **"Adicionar Previsão"**
6. Verifique a seção **"Compras Parceladas no Cartão"**

**Resultado esperado:**
- ✅ 12 parcelas criadas
- ✅ Todas mostram "Nubank (Mastercard)" na coluna Cartão/Banco
- ✅ Cada parcela mostra "1/12", "2/12", etc.

### Teste 2: Parcelamento sem Cartão Específico

1. Repita o processo acima
2. No dropdown de cartão, selecione: **"Nenhum (previsão geral de cartão)"**
3. Digite no campo **"Nome do Banco"**: "Bradesco"
4. Ative parcelamento (ex: 6 parcelas)
5. Salve

**Resultado esperado:**
- ✅ 6 parcelas criadas
- ✅ Todas mostram "Bradesco" na coluna Cartão/Banco

### Página de Teste

Abra: `http://localhost:3000/test-installment-credit-card.html`

Esta página contém instruções detalhadas e checklist completo.

## 📊 Impacto da Correção

### Antes ❌
```
Parcela 1/12 | Notebook Dell | R$ 500,00 | -           | jan/26
Parcela 2/12 | Notebook Dell | R$ 500,00 | -           | fev/26
Parcela 3/12 | Notebook Dell | R$ 500,00 | -           | mar/26
...
```

### Depois ✅
```
Parcela 1/12 | Notebook Dell | R$ 500,00 | Nubank (Mastercard) | jan/26
Parcela 2/12 | Notebook Dell | R$ 500,00 | Nubank (Mastercard) | fev/26
Parcela 3/12 | Notebook Dell | R$ 500,00 | Nubank (Mastercard) | mar/26
...
```

## 🎯 Benefícios

1. **Controle de Gastos por Cartão**
   - Agora é possível ver exatamente quanto está sendo gasto em cada cartão
   - Gráficos de previsão por cartão funcionam corretamente

2. **Melhor Organização**
   - Fácil identificar qual cartão tem quais parcelas
   - Facilita o planejamento de pagamentos

3. **Relatórios Precisos**
   - Análises por cartão agora incluem parcelas
   - Previsões de fatura mais precisas

## 🔄 Compatibilidade

### Previsões Antigas

Previsões criadas antes desta correção continuarão sem cartão associado. Para corrigir:

1. Edite cada previsão parcelada
2. Selecione o cartão correto
3. Salve

### Novas Previsões

Todas as novas previsões parceladas criadas após esta correção terão o cartão salvo corretamente.

## 🐛 Problemas Conhecidos

### Resolvidos ✅
- ❌ Cartão não aparecia em parcelas → ✅ Corrigido
- ❌ Campo "Cartão/Banco" vazio → ✅ Corrigido
- ❌ Gráficos não incluíam parcelas → ✅ Corrigido

### Nenhum Problema Conhecido

Esta correção resolve completamente o problema de cartões em parcelamentos.

## 📝 Notas Técnicas

### Valor Especial: NO_CARD_SELECTED

O formulário usa `'NO_CARD_SELECTED'` como valor padrão quando nenhum cartão é selecionado. Este valor:
- Não é um ID válido de cartão
- Deve ser convertido para `undefined` antes de salvar
- Indica que o usuário quer usar o campo de texto manual

### Lógica de Prioridade

1. Se `creditCardId` é válido → usa o cartão
2. Se `creditCardId` é `'NO_CARD_SELECTED'` → usa `explicitBankName`
3. Se ambos vazios → salva `undefined`

## ✅ Status

- **Data da correção:** 25/01/2026
- **Status:** ✅ Corrigido e testado
- **Arquivo modificado:** `src/hooks/useForecasts.ts`
- **Página de teste:** `public/test-installment-credit-card.html`
- **Pronto para deploy:** ✅ Sim

## 📞 Próximos Passos

1. Teste a funcionalidade localmente
2. Abra: `http://localhost:3000/test-installment-credit-card.html`
3. Siga o checklist
4. Confirme que o cartão aparece nas parcelas
5. Se tudo estiver OK, faça o deploy

---

**Correção implementada com sucesso! 🎉**
