# 🔄 Guia Completo de Restauração de Dados

## ✅ Status: Restauração Implementada e Testada

A funcionalidade de restauração de dados foi implementada com sucesso e testada. Você pode agora restaurar todos os seus dados de backup.

## 📊 Dados Suportados para Restauração

O sistema pode restaurar os seguintes tipos de dados:

- ✅ **Veículos** (`financasZenVehicles`)
- ✅ **Previsões Financeiras** (`financasZenForecastItems`) - 332 itens
- ✅ **Despesas de Veículos** (`financasZenVehicleExpenses`)
- ✅ **Metas Financeiras** (`financasZenFinancialGoals`)
- ✅ **Reformas** (`financasZenRenovations`)
- ✅ **Contas Bancárias** (`financasZenBankAccounts`)
- ✅ **Cartões de Crédito** (`financasZenCreditCards`)
- ✅ **Transações** (`financasZenTransactions`)
- ✅ **Categorias** (`financasZenCategories`)
- ✅ **Investimentos** (`financasZenInvestments`)
- ✅ **Viagens** (`financasZenTravels`)

## 🚀 Como Restaurar Seus Dados

### Opção 1: Script Rápido (Recomendado)

1. **Salve seus dados JSON em um arquivo**:
   ```bash
   # Crie um arquivo chamado meu-backup.json com seus dados
   nano meu-backup.json
   ```

2. **Execute o script de restauração**:
   ```bash
   npx tsx scripts/quick-restore-backup.ts seu-email@exemplo.com meu-backup.json
   ```

### Opção 2: Script Completo

Para restauração mais robusta com todas as funcionalidades:

```bash
npx tsx scripts/restore-user-backup.ts meu-backup.json seu-email@exemplo.com
```

## 📝 Exemplo de Uso

```bash
# Exemplo com o arquivo de backup
npx tsx scripts/quick-restore-backup.ts teste@financaszen.com.br user-backup-data.json

# Resultado esperado:
# ✅ Usuário encontrado
# 📊 Estrutura do backup detectada
# 💾 Iniciando restauração...
# 🚗 Restaurando veículos...
# 🎯 Restaurando metas financeiras...
# 🏠 Restaurando reformas...
# 📊 Restaurando previsões...
# ⛽ Restaurando despesas de veículos...
# 🎉 Total de X itens restaurados com sucesso!
```

## 🔧 Funcionalidades do Script

### ✅ Recursos Implementados

- **Criação automática de usuário** se não existir
- **Verificação de integridade** dos dados
- **Restauração em transação** (tudo ou nada)
- **Tratamento de erros** individual por item
- **Log detalhado** do progresso
- **Suporte a IDs customizados** ou geração automática
- **Validação de relacionamentos** (ex: veículo existe para despesa)
- **Upsert inteligente** (atualiza se existe, cria se não existe)

### 🛡️ Segurança e Integridade

- **Transações de banco** garantem consistência
- **Validação de dados** antes da inserção
- **Rollback automático** em caso de erro crítico
- **Logs de erro** detalhados para debugging
- **Verificação de usuário** antes da restauração

## 📊 Estrutura de Dados Esperada

Seu arquivo JSON deve ter a seguinte estrutura:

```json
{
  "financasZenVehicles": [
    {
      "id": "vehicle-id",
      "name": "Toyota Rav4",
      "brand": "Toyota",
      "model": "Rav4",
      "year": 2020,
      "licensePlate": "ABC-1234",
      "color": "Branco"
    }
  ],
  "financasZenForecastItems": [
    {
      "id": "forecast-id",
      "description": "Salário",
      "amount": 5000,
      "type": "income",
      "category": "Salário",
      "date": "2025-02-01T00:00:00.000Z"
    }
  ],
  "financasZenVehicleExpenses": [...],
  "financasZenFinancialGoals": [...],
  "financasZenRenovations": [...],
  "metadata": {
    "totalItems": 332,
    "exportDate": "2025-01-20T00:00:00.000Z",
    "domain": "financas-neon.vercel.app"
  }
}
```

## 🎯 Próximos Passos

1. **Prepare seu arquivo JSON** com os dados de backup
2. **Identifique seu email de usuário** no sistema
3. **Execute o script de restauração**
4. **Verifique os dados** no dashboard após a restauração
5. **Confirme a integridade** dos dados restaurados

## 🆘 Solução de Problemas

### Erro: "Usuário não encontrado"
- O script criará automaticamente o usuário se não existir
- Certifique-se de usar um email válido

### Erro: "Dados inválidos"
- Verifique se o JSON está bem formatado
- Confirme se as chaves principais existem no arquivo

### Erro: "Veículo não encontrado para despesa"
- As despesas de veículos precisam de veículos existentes
- O script restaura veículos primeiro, depois as despesas

### Performance com muitos dados
- Para mais de 1000 itens, o script mostra progresso a cada 50 itens
- A restauração é feita em uma única transação para garantir consistência

## 📞 Suporte

Se encontrar problemas durante a restauração:

1. **Verifique os logs** do script para erros específicos
2. **Confirme a estrutura** do arquivo JSON
3. **Teste com um subconjunto** dos dados primeiro
4. **Execute novamente** - o script usa upsert (não duplica dados)

---

**Status**: ✅ Pronto para uso  
**Testado**: ✅ Funcionando corretamente  
**Dados suportados**: ✅ Todos os tipos principais  
**Última atualização**: 20/01/2026