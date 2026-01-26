# 🧪 Teste Local: Previsões com Cartão

## 📋 Checklist de Teste

Execute estes testes **antes** de fazer deploy para produção.

## 🚀 Passo 1: Iniciar o Servidor

```bash
npm run dev
```

Aguarde até ver:
```
✓ Ready in X.Xs
○ Local:   http://localhost:3000
```

## 🔐 Passo 2: Fazer Login

1. Abra: http://localhost:3000
2. Faça login com: **chorstconsult@gmail.com**
3. Aguarde o dashboard carregar

## 🧪 Teste 1: Criar Previsão Simples com Cartão

### Passos:
1. Vá para **Previsões**
2. Clique em **"Adicionar Previsão"**
3. Preencha:
   - **Mês:** Janeiro/2026
   - **Descrição:** "Teste Cartão Simples"
   - **Valor:** 100.00
   - **Tipo:** Selecione **"Compra Cartão"** (ícone 💳)
4. Verifique se aparecem os campos:
   - ✅ Cartão de Crédito Associado
   - ✅ Nome do Banco (Opcional)
5. Selecione um cartão (ex: Bradesco)
6. Clique em **"Adicionar Previsão"**

### Resultado Esperado:
- ✅ Toast de sucesso: "Previsão(ões) adicionada(s)"
- ✅ Previsão aparece na lista
- ✅ Coluna "Cartão/Banco" mostra "Bradesco"

### Se Falhar:
- ❌ Botão não funciona → Abra console (F12) e veja erros
- ❌ Cartão não aparece → Verifique logs do servidor (terminal)

## 🧪 Teste 2: Criar Previsão Parcelada com Cartão

### Passos:
1. Clique em **"Adicionar Previsão"** novamente
2. Preencha:
   - **Mês:** Janeiro/2026
   - **Descrição:** "Teste Notebook Parcelado"
   - **Valor:** 500.00 (valor de UMA parcela)
   - **Tipo:** **"Compra Cartão"** 💳
   - **Cartão:** Selecione **Nubank**
3. Ative o toggle **"Compra Parcelada?"**
4. Preencha:
   - **Parcela Atual:** 1
   - **Total de Parcelas:** 3
5. Clique em **"Adicionar Previsão"**

### Resultado Esperado:
- ✅ Toast: "Previsão(ões) adicionada(s)"
- ✅ 3 previsões criadas (uma para cada mês)
- ✅ Seção "Compras Parceladas no Cartão" mostra as 3 parcelas
- ✅ Todas as parcelas mostram "Nubank" na coluna Cartão/Banco
- ✅ Cada parcela mostra "1/3", "2/3", "3/3"

### Verificar Logs do Servidor:
No terminal onde o servidor está rodando, você deve ver:

```
📥 [FORECAST API] Dados recebidos: {
  "creditCardId": "cmk...",
  "description": "Teste Notebook Parcelado",
  ...
}
🧹 [FORECAST API] Dados limpos: {
  "creditCardId": "cmk...",
  "explicitBankName": null,
  ...
}
✅ [FORECAST API] Previsão criada: cmk...
```

### Se Falhar:
- ❌ Só 1 previsão criada → Problema no hook useForecasts
- ❌ Cartão vazio → Verifique se `creditCardId` está sendo enviado
- ❌ Erro 500 → Veja logs do servidor

## 🧪 Teste 3: Editar Previsão e Alterar Cartão

### Passos:
1. Clique no ícone de **editar** (lápis) em uma previsão
2. Altere o cartão selecionado (ex: de Bradesco para BRB)
3. Clique em **"Atualizar Previsão"**

### Resultado Esperado:
- ✅ Toast: "Previsão atualizada"
- ✅ Cartão atualizado na lista
- ✅ Coluna "Cartão/Banco" mostra o novo cartão

### Verificar Logs do Servidor:
```
📥 [FORECAST API UPDATE] Dados recebidos: {...}
🧹 [FORECAST API UPDATE] Dados limpos: {...}
✅ [FORECAST API UPDATE] Previsão atualizada: cmk...
```

## 🧪 Teste 4: Previsão sem Cartão Específico

### Passos:
1. Clique em **"Adicionar Previsão"**
2. Preencha:
   - **Tipo:** **"Compra Cartão"** 💳
   - **Descrição:** "Teste Banco Manual"
   - **Valor:** 200.00
   - **Cartão:** Selecione **"Nenhum (previsão geral de cartão)"**
3. Digite no campo **"Nome do Banco"**: "Bradesco"
4. Clique em **"Adicionar Previsão"**

### Resultado Esperado:
- ✅ Previsão criada
- ✅ Coluna "Cartão/Banco" mostra "Bradesco"
- ✅ Não está vinculada a um cartão específico

## 🧪 Teste 5: Verificar Gráficos

### Passos:
1. Role a página até a seção de gráficos
2. Verifique o gráfico **"Previsão de Gastos por Cartão"**

### Resultado Esperado:
- ✅ Gráfico mostra os cartões com previsões
- ✅ Valores corretos para cada cartão
- ✅ Inclui as previsões parceladas

## 🧪 Teste 6: Deletar Previsões de Teste

### Passos:
1. Clique no ícone de **deletar** (lixeira) nas previsões de teste
2. Confirme a exclusão

### Resultado Esperado:
- ✅ Previsões removidas da lista
- ✅ Gráficos atualizados

## 📊 Checklist Final

Antes de fazer deploy, confirme:

- [ ] ✅ Teste 1: Previsão simples com cartão funciona
- [ ] ✅ Teste 2: Previsão parcelada com cartão funciona
- [ ] ✅ Teste 3: Edição de previsão funciona
- [ ] ✅ Teste 4: Previsão sem cartão específico funciona
- [ ] ✅ Teste 5: Gráficos mostram dados corretos
- [ ] ✅ Teste 6: Exclusão funciona
- [ ] ✅ Logs do servidor aparecem corretamente
- [ ] ✅ Nenhum erro no console do navegador (F12)

## 🐛 Troubleshooting

### Problema: Botão "Adicionar Previsão" não funciona

**Verificar:**
1. Console do navegador (F12) → Aba Console
2. Procure por erros em vermelho
3. Verifique se há erro de validação do formulário

**Possíveis causas:**
- Campo obrigatório não preenchido
- Erro de validação do Zod
- Problema de rede

### Problema: Cartão não aparece nas parcelas

**Verificar:**
1. Logs do servidor (terminal)
2. Procure por `[FORECAST API]`
3. Veja se `creditCardId` está sendo enviado

**Possíveis causas:**
- `NO_CARD_SELECTED` não está sendo limpo
- API não está recebendo o `creditCardId`
- Problema no hook useForecasts

### Problema: Erro 500 ao criar previsão

**Verificar:**
1. Logs do servidor (terminal)
2. Procure por `❌ [FORECAST API]`
3. Veja a mensagem de erro completa

**Possíveis causas:**
- Problema de conexão com banco
- Campo obrigatório faltando
- Tipo de dado incorreto

## 📝 Logs Esperados

### Console do Navegador (F12)
```
✅ Previsão(ões) adicionada(s)
```

### Terminal do Servidor
```
📥 [FORECAST API] Dados recebidos: {
  "description": "Teste Notebook Parcelado",
  "amount": -500,
  "type": "expense",
  "category": "Cartão de Crédito",
  "date": "2026-01-01T00:00:00.000Z",
  "creditCardId": "cmkrbiuux0005godcf5dhj1h0",
  "isInstallment": true,
  "currentInstallment": 1,
  "totalInstallments": 3
}
🧹 [FORECAST API] Dados limpos: {
  "description": "Teste Notebook Parcelado",
  "amount": -500,
  "type": "expense",
  "category": "Cartão de Crédito",
  "date": "2026-01-01T00:00:00.000Z",
  "creditCardId": "cmkrbiuux0005godcf5dhj1h0",
  "explicitBankName": null,
  "bankAccountId": null,
  "isInstallment": true,
  "currentInstallment": 1,
  "totalInstallments": 3
}
✅ [FORECAST API] Previsão criada: cmkuh9xyz...
```

## ✅ Tudo Funcionando?

Se todos os testes passaram:

1. ✅ Commit das alterações (já feito)
2. ✅ Push para GitHub (já feito)
3. 🚀 **Pronto para deploy!**

Execute:
```bash
vercel --prod
```

## ❌ Algum Teste Falhou?

Se algum teste falhou:

1. **NÃO faça deploy**
2. Compartilhe:
   - Print da tela mostrando o problema
   - Logs do console do navegador (F12)
   - Logs do servidor (terminal)
3. Vamos corrigir antes de fazer deploy

---

**Última atualização:** 25/01/2026  
**Status:** Aguardando testes locais
