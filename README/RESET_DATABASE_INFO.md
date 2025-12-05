# Informação sobre Reset do Banco de Dados

## O que aconteceu?

Durante a migration para adicionar os campos `logoKey` e `photoUrl` na tabela `bank_accounts`, o Prisma detectou drift (diferenças entre o schema e o banco) e precisou fazer um reset completo do banco de dados.

## Consequências

- ✅ Todos os dados foram recriados pelo seed
- ✅ Um novo usuário admin foi criado: `chorstconsult@gmail.com`
- ✅ Todos os dados foram associados ao novo usuário admin
- ⚠️ Você precisa fazer logout e login novamente

## Como resolver

1. **Fazer logout**: Clique no seu avatar e selecione "Sair"
2. **Fazer login novamente**: Use o Google OAuth com o email `chorstconsult@gmail.com`
3. **Pronto!**: Seus dados estarão disponíveis

## Dados atualizados

Os seguintes dados foram migrados para o novo usuário admin:
- 2 Contas bancárias
- 1 Cartão de crédito
- 5 Transações
- 5 Categorias
- 1 Meta financeira
- 1 Investimento
- 1 Veículo
- 1 Reforma
- 1 Viagem

## Scripts criados

Para facilitar futuras migrações, foram criados os seguintes scripts:

- `scripts/check-user.ts` - Verifica usuários no banco
- `scripts/create-admin.ts` - Cria usuário admin
- `scripts/fix-all-data.ts` - Associa todos os dados ao admin

## Novos recursos adicionados

✅ **Cores dos bancos nos cards de contas bancárias**
- Cada banco tem sua cor característica
- Detecção automática do banco pelo nome
- Suporte para logos personalizados

✅ **Campos adicionados ao schema**
- `logoKey`: Chave do logo pré-definido do banco
- `photoUrl`: URL para logo customizado
