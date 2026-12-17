# Troubleshooting: Importação de Backup Local (JSON)

## ✅ Melhorias Recentes Implementadas

### 1. Problema Resolvido: Logout após Importação
**Causa:** Uso de `window.location.reload()` causava perda de sessão  
**Solução:** Substituído por `router.refresh()` do Next.js que mantém a sessão ativa

### 2. Feedback Visual Melhorado
- ✅ Botão mostra "Importando..." com spinner durante o processo
- ✅ Botão fica desabilitado durante importação
- ✅ Toast com estatísticas detalhadas ao finalizar
- ✅ Alerta sobre erros se houver

### 3. Estatísticas Detalhadas
Agora você vê exatamente o que foi importado:
- Categorias
- Contas bancárias
- Cartões de crédito
- Transações
- Metas financeiras
- Investimentos

### 4. Melhor Tratamento de Erros
- Erros individuais não interrompem toda a importação
- Lista de erros é retornada ao usuário
- Logs detalhados no console para debug

## Como Usar o Backup Local

### Exportar Dados

1. Vá em **Configurações** → **Backup Local**
2. Clique em **"Exportar para Arquivo"**
3. Arquivo será baixado: `financas-zen-backup-YYYY-MM-DD.json`

### Importar Dados

1. Vá em **Configurações** → **Backup Local**
2. Clique em **"Escolher arquivo"**
3. Selecione o arquivo JSON exportado
4. Clique em **"Importar de Arquivo"**
5. Confirme no diálogo de alerta
6. **⚠️ IMPORTANTE:** Se você estiver conectado ao Google Drive, será desconectado automaticamente durante a importação para evitar conflitos
7. Aguarde a mensagem de sucesso
8. ✅ Os dados são importados com sucesso
9. Se desejar, faça login novamente no Google Drive para sincronizar os novos dados

## Formato do JSON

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
      "date": "2024-01-15T00:00:00.000Z",
      "status": "completed",
      "category": "Alimentação"
    }
  ],
  "financialGoals": [...],
  "investments": [...],
  "vehicles": [...],
  "renovations": [...],
  "travels": [...]
}
```

## Possíveis Problemas e Soluções

### ⚠️ Dados Importados São Sobrescritos pelo Google Drive
**Causa:** O sistema salva automaticamente no Google Drive a cada 2.5 segundos, sobrescrevendo os dados importados  
**Solução:** O sistema agora desconecta automaticamente do Google Drive durante a importação. Após importar, você pode fazer login novamente se desejar sincronizar.

### ❌ Erro: "Não autorizado"
**Causa:** Sessão expirada  
**Solução:** Faça login novamente antes de importar

### ❌ Erro: "Dados inválidos"
**Causa:** Arquivo JSON corrompido ou formato incorreto  
**Solução:** 
- Verifique se o arquivo é um JSON válido
- Exporte um novo backup e tente novamente
- Use um validador JSON online

### ❌ Erro: "Timeout"
**Causa:** Arquivo muito grande (muitas transações)  
**Solução:** 
- O timeout é de 60 segundos
- Divida o arquivo em partes menores (máximo 500 transações)
- Importe em lotes separados

### ❌ Erro: "Erro ao ler arquivo"
**Causa:** Problema ao ler o arquivo selecionado  
**Solução:** 
- Verifique se o arquivo não está corrompido
- Tente abrir o arquivo em um editor de texto
- Certifique-se de que é um arquivo .json válido

### ⚠️ Alguns itens não foram importados
**Causa:** Erros individuais em itens específicos  
**Solução:**
- Verifique a mensagem de erro no toast
- Veja os logs no console do navegador (F12)
- Corrija os dados problemáticos e tente novamente

### ⚠️ Transações sem categoria
**Causa:** Categorias não existem ou nomes não correspondem  
**Solução:**
- Importe categorias ANTES das transações
- Ou crie as categorias manualmente primeiro
- Verifique se os nomes das categorias estão exatos

## Logs para Debug

### No Navegador (Console)

1. Abra DevTools (F12)
2. Vá na aba **Console**
3. Procure por:
   ```
   Iniciando importação de backup local...
   Importação concluída: { success: true, results: {...} }
   ```

### No Servidor (Vercel/Terminal)

```
Iniciando importação...
Importando 5 categorias...
Importando 2 contas bancárias...
Importando 1 cartões de crédito...
Importando 150 transações...
Lote 0-100: 100 transações importadas
Lote 100-200: 50 transações importadas
Importação concluída! { categories: 5, bankAccounts: 2, ... }
```

## Exemplo de Resposta de Sucesso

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
    "investments": 2,
    "vehicles": 0,
    "renovations": 0,
    "travels": 0
  }
}
```

## Exemplo de Resposta com Erros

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

## Dicas para Importação Grande

### 1. Divida o Arquivo
Se você tem muitas transações (mais de 500), divida em partes menores:

```javascript
// Cole no console do navegador (F12)
const data = /* seu JSON grande aqui */;
const chunkSize = 500;

for (let i = 0; i < data.transactions.length; i += chunkSize) {
  const chunk = {
    categories: data.categories,
    bankAccounts: data.bankAccounts,
    creditCards: data.creditCards,
    transactions: data.transactions.slice(i, i + chunkSize)
  };
  
  const blob = new Blob([JSON.stringify(chunk, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-parte-${Math.floor(i / chunkSize) + 1}.json`;
  a.click();
}
```

### 2. Ordem de Importação

Importe nesta ordem para evitar problemas:
1. **Categorias** (primeiro)
2. **Contas bancárias**
3. **Cartões de crédito**
4. **Transações** (por último, pois dependem das categorias)
5. **Metas e investimentos**

### 3. Aguarde Cada Importação
- Não tente importar múltiplos arquivos ao mesmo tempo
- Aguarde a mensagem de sucesso antes de importar o próximo

### 4. Verifique os Dados
Após cada importação, verifique se os dados estão corretos:
- Dashboard mostra os valores atualizados
- Transações aparecem na lista
- Categorias estão disponíveis

## Diferença: Backup Local vs Google Drive

| Recurso | Backup Local | Google Drive |
|---------|--------------|--------------|
| Onde salva | Arquivo no seu computador | Nuvem do Google |
| Automático | ❌ Não | ✅ Sim |
| Versionamento | ❌ Não | ✅ Sim (histórico) |
| Sincronização | ❌ Não | ✅ Entre dispositivos |
| Requer login Google | ❌ Não | ✅ Sim |
| Controle total | ✅ Sim | ⚠️ Depende do Google |

## Quando Usar Cada Um?

### Use Backup Local quando:
- Quer controle total dos seus dados
- Não quer conectar com Google
- Precisa migrar dados entre contas
- Quer fazer backup manual pontual

### Use Google Drive quando:
- Quer backup automático
- Usa múltiplos dispositivos
- Quer histórico de versões
- Quer restaurar backups antigos

---

**Última atualização**: Melhorias na importação local - mantém sessão ativa e feedback visual aprimorado
