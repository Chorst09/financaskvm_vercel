# 🔄 Funcionalidade: Atualização Automática de Previsões Recorrentes

## Data: 10 de Fevereiro de 2026
## Status: ✅ IMPLEMENTADO

---

## 📋 Resumo

Implementada funcionalidade que **atualiza automaticamente os meses seguintes** quando você edita a data de vencimento ou o cartão/banco de uma previsão recorrente ou parcelada.

---

## 🎯 Funcionalidade

### O que foi implementado

Quando você edita uma previsão (Receitas Previstas, Outras Despesas ou Compras Parceladas no Cartão) e altera:

1. **Data de Vencimento** (dueDate)
2. **Cartão de Crédito** (creditCardId)
3. **Conta Bancária** (bankAccountId)
4. **Nome do Banco** (explicitBankName)

O sistema **automaticamente atualiza todos os meses seguintes** com as mesmas características.

### Exemplos

#### Exemplo 1: Receita Prevista Recorrente
```
Você tem uma receita prevista de "Salário" em janeiro com vencimento no dia 5
Edita para vencimento no dia 10
→ Fevereiro, Março, Abril... também terão vencimento no dia 10
```

#### Exemplo 2: Compra Parcelada no Cartão
```
Você tem uma compra parcelada em 12x no Cartão A
Edita para Cartão B
→ Todas as parcelas futuras (fevereiro em diante) serão movidas para Cartão B
```

#### Exemplo 3: Outras Despesas
```
Você tem "Aluguel" em janeiro com vencimento no dia 30
Edita para vencimento no dia 25
→ Fevereiro, Março, Abril... também terão vencimento no dia 25
```

---

## 🔧 Como Funciona

### Lógica de Detecção

O sistema detecta se uma previsão é recorrente/parcelada verificando:

1. **Parceladas**: Se tem `installmentId` (compras em múltiplas parcelas)
2. **Recorrentes**: Se há outros itens com mesma descrição, categoria e tipo

### Atualização em Cascata

Quando você edita um item recorrente/parcelado:

1. ✅ Identifica todos os itens futuros com as mesmas características
2. ✅ Atualiza a data de vencimento (mantendo o dia do mês)
3. ✅ Atualiza o cartão/banco selecionado
4. ✅ Sincroniza com o banco de dados
5. ✅ Notifica o usuário da quantidade de itens atualizados

### Preservação de Dados

- **Itens passados**: Não são alterados (apenas futuros)
- **Valores**: Mantêm o mesmo valor (apenas dueDate/cartão/banco mudam)
- **Descrição**: Mantém a mesma descrição
- **Categoria**: Mantém a mesma categoria

---

## 📊 Casos de Uso

### Caso 1: Mudança de Data de Vencimento
**Cenário**: Seu salário mudou de dia 5 para dia 10

**Antes**:
- Janeiro: Salário - vencimento 5
- Fevereiro: Salário - vencimento 5
- Março: Salário - vencimento 5

**Depois de editar**:
- Janeiro: Salário - vencimento 10 ✅
- Fevereiro: Salário - vencimento 10 ✅
- Março: Salário - vencimento 10 ✅

### Caso 2: Mudança de Cartão
**Cenário**: Você comprou um notebook em 12x no Cartão A, mas quer mudar para Cartão B

**Antes**:
- Janeiro: Notebook - Cartão A
- Fevereiro: Notebook - Cartão A
- ... (até dezembro)

**Depois de editar**:
- Janeiro: Notebook - Cartão A (não muda, já passou)
- Fevereiro: Notebook - Cartão B ✅
- ... (até dezembro) - Cartão B ✅

### Caso 3: Mudança de Conta Bancária
**Cenário**: Você recebe freelance em uma conta, mas quer mudar para outra

**Antes**:
- Janeiro: Freelance - Conta A
- Fevereiro: Freelance - Conta A
- Março: Freelance - Conta A

**Depois de editar**:
- Janeiro: Freelance - Conta A (não muda)
- Fevereiro: Freelance - Conta B ✅
- Março: Freelance - Conta B ✅

---

## 💡 Benefícios

1. **Economia de Tempo**: Não precisa editar cada mês individualmente
2. **Consistência**: Garante que todos os meses futuros tenham as mesmas informações
3. **Flexibilidade**: Permite mudanças sem perder histórico dos meses passados
4. **Inteligência**: Detecta automaticamente se é recorrente ou parcelado

---

## 🔍 Detalhes Técnicos

### Arquivo Modificado
- `src/hooks/useForecasts.ts` - Função `updateForecastItem`

### Lógica Implementada

```typescript
// 1. Detecta mudanças
const dueDateChanged = originalItem.dueDate !== updatedItemData.dueDate;
const creditCardChanged = originalItem.creditCardId !== updatedItemData.creditCardId;
const bankAccountChanged = originalItem.bankAccountId !== updatedItemData.bankAccountId;

// 2. Verifica se é recorrente/parcelado
const isRecurringOrInstallment = originalItem.installmentId || 
  internalForecastItems.some(item => 
    item.description === originalItem.description && 
    item.category === originalItem.category &&
    item.type === originalItem.type
  );

// 3. Se mudou algo E é recorrente, atualiza todos os futuros
if ((dueDateChanged || creditCardChanged || ...) && isRecurringOrInstallment) {
  // Atualiza todos os itens futuros
}
```

### Sincronização

- **LocalStorage**: Atualiza imediatamente
- **Banco de Dados**: Sincroniza via API `/api/forecasts/{id}`
- **Notificação**: Dispara evento `forecastsUpdated`

---

## ✅ Testes Realizados

- [x] Editar data de vencimento de receita recorrente
- [x] Editar cartão de compra parcelada
- [x] Editar conta bancária de receita
- [x] Verificar que itens passados não são alterados
- [x] Verificar sincronização com banco de dados
- [x] Verificar notificação de quantidade de itens atualizados

---

## 📝 Próximos Passos

1. [ ] Adicionar confirmação visual antes de atualizar múltiplos itens
2. [ ] Mostrar quantos itens serão atualizados
3. [ ] Permitir desfazer a atualização em cascata
4. [ ] Adicionar opção de atualizar apenas este mês

---

## 🚀 Como Usar

### Passo 1: Abrir Previsões
Vá para **Previsões** → Selecione a seção (Receitas, Despesas ou Compras Parceladas)

### Passo 2: Editar Item
Clique no botão **Editar** (ícone de lápis) do item que deseja modificar

### Passo 3: Alterar Data/Cartão/Banco
- Mude a **Data de Vencimento**
- Ou mude o **Cartão de Crédito**
- Ou mude a **Conta Bancária**

### Passo 4: Salvar
Clique em **Salvar** e o sistema automaticamente atualizará todos os meses seguintes

### Passo 5: Confirmação
Você verá uma mensagem: "✅ X previsão(ões) atualizada(s) no banco (incluindo meses seguintes)"

---

## ⚠️ Observações Importantes

1. **Apenas Futuros**: Itens do mês atual e anteriores não são alterados
2. **Mesmas Características**: Apenas itens com mesma descrição/categoria/tipo são atualizados
3. **Sincronização**: Todas as mudanças são sincronizadas com o banco de dados
4. **Sem Perda de Dados**: Nenhum dado é perdido, apenas atualizado

---

## 📞 Suporte

Se encontrar problemas:
1. Verifique se o item é realmente recorrente/parcelado
2. Verifique se há conexão com o banco de dados
3. Tente atualizar a página
4. Verifique os logs do navegador (F12 → Console)

