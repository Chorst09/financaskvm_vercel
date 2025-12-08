# 📥 Como Importar Backup de Dados

Este guia explica como importar dados de um arquivo de backup JSON para o banco de dados.

## 📋 Pré-requisitos

1. Ter um arquivo de backup JSON (ex: `backup.json`)
2. Ter um usuário criado no sistema
3. Conhecer o ID do usuário que receberá os dados

## 🔍 Descobrir o ID do Usuário

### Opção 1: Usar o comando list-users (Recomendado)

```bash
npm run list-users
```

Este comando mostra todos os usuários com seus IDs, emails e informações relevantes.

### Opção 2: Usar o Prisma Studio

```bash
npm run db:studio
```

Navegue até a tabela `User` e copie o ID do usuário desejado.

## 🚀 Como Executar a Importação

### Passo 1: Listar usuários disponíveis

```bash
npm run list-users
```

Copie o ID do usuário que receberá os dados importados.

### Passo 2: Executar a importação

#### Opção A: Usando o comando npm (Recomendado)

```bash
npm run import-backup backup.json <USER_ID>
```

#### Opção B: Usando tsx diretamente

```bash
npx tsx scripts/import-backup.ts backup.json <USER_ID>
```

#### Opção C: Usando o script de teste

```bash
./scripts/test-import.sh
```

Este script verifica o backup e lista os usuários automaticamente.

### Passo 3: Importação Completa (Recomendado)

Use o script all-in-one que faz tudo automaticamente:

```bash
./scripts/full-import.sh <USER_ID>
```

Este script:
1. Verifica se o arquivo de backup existe
2. Confirma a operação com você
3. Executa a importação
4. Valida os dados importados
5. Mostra um resumo completo

### Exemplo Prático Completo

```bash
# Opção 1: Processo manual passo a passo
npm run list-users
npm run import-backup backup.json cm4xqvwxe0000uxwz1234abcd
npm run validate-import cm4xqvwxe0000uxwz1234abcd

# Opção 2: Script automático (recomendado)
./scripts/full-import.sh cm4xqvwxe0000uxwz1234abcd
```

## 📊 O que será importado

O script importa os seguintes dados do backup:

✅ **Contas Bancárias** (`bankAccounts`)
- Nome do banco
- Tipo de conta
- Saldo inicial

✅ **Cartões de Crédito** (`creditCards`)
- Nome do cartão
- Limite de crédito
- Dia de vencimento
- Dia de fechamento

✅ **Categorias Personalizadas** (`customCategories`)
- Nome da categoria
- Tipo (receita/despesa)
- Ícone

✅ **Transações** (`transactions`)
- Descrição
- Valor
- Tipo (receita/despesa)
- Data
- Status
- Vinculação com conta/cartão

✅ **Veículos** (`vehicles`)
- Nome
- Marca e modelo
- Ano
- Placa

✅ **Metas Financeiras** (`financialGoals`)
- Nome da meta
- Valor alvo
- Prazo

⏭️ **Ignorados** (não existem no schema atual):
- Itens de previsão (`forecastItems`)
- Despesas de veículos (`vehicleExpenses`)
- Manutenções agendadas (`scheduledMaintenances`)
- Contribuições para metas (`goalContributions`)

## 📝 Formato do Arquivo de Backup

O arquivo JSON deve ter a seguinte estrutura:

```json
{
  "transactions": [...],
  "bankAccounts": [...],
  "creditCards": [...],
  "forecastItems": [...],
  "vehicles": [...],
  "vehicleExpenses": [...],
  "scheduledMaintenances": [...],
  "financialGoals": [...],
  "goalContributions": [...],
  "customCategories": [...]
}
```

## ⚠️ Avisos Importantes

1. **IDs Duplicados**: O script tentará criar registros com os IDs originais. Se já existirem, haverá erro.
2. **Backup do Banco**: Faça backup do banco de dados antes de importar.
3. **Categorias**: Categorias que não existirem serão criadas automaticamente.
4. **Relacionamentos**: Certifique-se de que os IDs de contas e cartões no backup existam.

## 🔧 Solução de Problemas

### Erro: "Unique constraint failed"

Significa que já existe um registro com o mesmo ID. Opções:
1. Limpar o banco de dados antes de importar
2. Modificar os IDs no arquivo de backup
3. Usar `upsert` ao invés de `create` no script

### Erro: "Foreign key constraint failed"

Significa que uma transação referencia uma conta/cartão que não existe. Verifique:
1. Se todas as contas bancárias foram importadas primeiro
2. Se todos os cartões de crédito foram importados
3. Se os IDs no backup estão corretos

### Erro: "User not found"

O ID do usuário fornecido não existe. Verifique:
1. Se o usuário foi criado
2. Se o ID está correto (copie do Prisma Studio)

## 📊 Exemplo de Saída

```
🔄 Iniciando importação...
📊 Importando contas bancárias...
✅ 3 contas importadas
💳 Importando cartões de crédito...
✅ 3 cartões importados
🏷️  Importando categorias...
✅ 2 categorias importadas
💰 Importando transações...
✅ 9 transações importadas
⏭️  Pulando previsões (não existe no schema atual)...
ℹ️  0 previsões ignoradas
🚗 Importando veículos...
✅ 1 veículos importados
⏭️  Pulando despesas de veículos (não existe no schema atual)...
ℹ️  0 despesas de veículos ignoradas
⏭️  Pulando manutenções agendadas (não existe no schema atual)...
ℹ️  0 manutenções ignoradas
🎯 Importando metas financeiras...
✅ 0 metas importadas
⏭️  Pulando contribuições (não existe no schema atual)...
ℹ️  0 contribuições ignoradas
✨ Importação concluída com sucesso!
```

## ✅ Validar Importação

Após importar, valide os dados:

```bash
npm run validate-import <USER_ID>
```

Este comando mostra:
- Quantidade de registros importados
- Totais de receitas e despesas
- Lista de contas e cartões
- Avisos sobre dados inconsistentes

### Exemplo

```bash
npm run validate-import cm4xqvwxe0000uxwz1234abcd
```

## 🔄 Resetar e Reimportar

Se precisar reimportar os dados:

```bash
# 1. Resetar o banco de dados
npx prisma migrate reset

# 2. Recriar o usuário admin
npm run create-admin

# 3. Importar o backup novamente
npm run import-backup backup.json <USER_ID>

# 4. Validar a importação
npm run validate-import <USER_ID>
```

## 📚 Recursos Adicionais

- [Documentação do Prisma](https://www.prisma.io/docs)
- [Schema do Banco de Dados](../prisma/schema.prisma)
- [Scripts de Administração](./COMO_INICIAR.md)
