# Troubleshooting: Importação de Dados JSON

## 🐛 Problema: Dados não são salvos após importação

### Melhorias Implementadas

1. ✅ **Contadores de itens** - Agora você vê quantos itens foram importados
2. ✅ **Mensagens de erro detalhadas** - Erros específicos para cada item
3. ✅ **Conversão de tipos** - parseFloat() e parseInt() para garantir tipos corretos
4. ✅ **Logs informativos** - Console mostra progresso da importação
5. ✅ **Estatísticas de retorno** - API retorna resumo do que foi importado

### Como Testar

1. **Exporte seus dados** de outra conta
2. **Faça login** na conta de destino
3. **Vá em Configurações** > **Importar Dados**
4. **Selecione o arquivo JSON**
5. **Clique em Importar**
6. **Verifique a mensagem de sucesso** com estatísticas

### Formato do JSON Esperado

```json
{
  "categories": [
    {
      "name": "Alimentação",
      "type": "expense",
      "color": "#ef4444"
    }
  ],
  "bankAccounts": [
    {
      "name": "Conta Corrente",
      "accountNumber": "12345-6",
      "balance": 1000.50,
      "accountType": "corrente"
    }
  ],
  "creditCards": [
    {
      "name": "Cartão Visa",
      "cardNumber": "****1234",
      "limit": 5000,
      "currentBalance": 1500,
      "dueDay": 10,
      "closingDay": 5
    }
  ],
  "transactions": [
    {
      "description": "Supermercado",
      "amount": 150.00,
      "type": "expense",
      "date": "2024-01-15",
      "status": "completed",
      "category": "Alimentação"
    }
  ]
}
```

### Possíveis Causas de Falha

#### 1. Timeout do Banco de Dados (Neon)

**Sintoma**: Importação falha com muitos dados

**Solução**:
- Divida o arquivo JSON em partes menores
- Importe categorias e contas primeiro
- Depois importe transações em lotes

#### 2. Formato de Dados Incorreto

**Sintoma**: Alguns itens não são importados

**Solução**:
- Verifique se os números estão como números, não strings
- Verifique se as datas estão no formato ISO (YYYY-MM-DD)
- Verifique se os tipos estão corretos (expense/income)

#### 3. Categorias Não Existem

**Sintoma**: Transações importadas sem categoria

**Solução**:
- Importe categorias ANTES das transações
- Ou crie as categorias manualmente primeiro

#### 4. Campos Obrigatórios Faltando

**Sintoma**: Erro ao importar item específico

**Solução**:
- Verifique se todos os campos obrigatórios estão presentes:
  - Categorias: name, type
  - Contas: name, accountNumber
  - Cartões: name, cardNumber
  - Transações: description, amount, type, date

### Verificar Logs

#### No Navegador (Console)

1. Abra DevTools (F12)
2. Vá na aba Console
3. Procure por mensagens de erro
4. Copie e analise os erros

#### No Servidor (Vercel)

1. Acesse Vercel Dashboard
2. Vá em Deployments
3. Clique no deployment ativo
4. Vá em Functions
5. Procure por `/api/import`
6. Veja os logs

### Exemplo de Resposta de Sucesso

```json
{
  "success": true,
  "message": "Dados importados com sucesso!",
  "results": {
    "categories": 5,
    "bankAccounts": 2,
    "creditCards": 1,
    "transactions": 150,
    "financialGoals": 3,
    "investments": 0,
    "vehicles": 0,
    "renovations": 0,
    "travels": 0
  }
}
```

### Exemplo de Resposta com Erros

```json
{
  "success": true,
  "message": "Dados importados com sucesso!",
  "results": {
    "categories": 4,
    "bankAccounts": 2,
    "creditCards": 1,
    "transactions": 145,
    "errors": [
      "Erro ao importar categoria Outros: Duplicate entry",
      "Erro ao importar lote de transações 100-200: Timeout"
    ]
  }
}
```

### Dicas para Importação Grande

1. **Divida o arquivo** em partes menores (máximo 500 transações por vez)
2. **Importe na ordem**:
   - Categorias
   - Contas bancárias
   - Cartões de crédito
   - Transações
   - Metas e investimentos
3. **Aguarde** cada importação completar antes da próxima
4. **Verifique** os dados após cada importação

### Script para Dividir JSON Grande

```javascript
// Abra o console do navegador e cole este código
const data = /* seu JSON grande aqui */;
const chunkSize = 500;

// Dividir transações em partes
for (let i = 0; i < data.transactions.length; i += chunkSize) {
  const chunk = {
    ...data,
    transactions: data.transactions.slice(i, i + chunkSize)
  };
  
  const blob = new Blob([JSON.stringify(chunk, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-part-${Math.floor(i / chunkSize) + 1}.json`;
  a.click();
}
```

### Contato para Suporte

Se o problema persistir:
1. Exporte um arquivo JSON pequeno (5-10 transações)
2. Tente importar
3. Copie a mensagem de erro completa
4. Entre em contato com o suporte

---

**Última atualização**: Melhorias na API de importação implementadas
