# ⚠️ Problema de Sessão - SOLUÇÃO

## O que está acontecendo?

Você está recebendo erro 500 ao tentar:
- Criar contas bancárias
- Importar dados do JSON
- Qualquer operação que salve dados no banco

## Por que isso acontece?

Durante a migration do banco de dados (para adicionar cores aos bancos), o banco foi resetado e um novo usuário foi criado. Porém, sua sessão ainda está usando o ID do usuário antigo que não existe mais.

## ✅ SOLUÇÃO SIMPLES

### Opção 1: Login com Email/Senha (RECOMENDADO)

1. **Faça logout** do sistema (clique no avatar → Sair)
2. **Faça login** com:
   - **Email**: `chorstconsult@gmail.com`
   - **Senha**: `Admin@123`
3. Pronto! Agora você pode usar o sistema normalmente

### Opção 2: Login com Google

1. **Faça logout** do sistema
2. **Faça login** novamente com o Google
3. O sistema criará automaticamente um novo usuário vinculado à sua conta Google

## Como saber se o problema foi resolvido?

Após fazer logout e login novamente:
- ✅ Você conseguirá criar contas bancárias
- ✅ Você conseguirá importar dados do JSON
- ✅ Todas as operações funcionarão normalmente

## Mensagens de erro que indicam este problema

- `Failed to load resource: the server responded with a status of 500`
- `Foreign key constraint violated: bank_accounts_userId_fkey`
- `Usuário não encontrado. Por favor, faça logout e login novamente`

## Dados foram perdidos?

**NÃO!** Seus dados foram migrados para o novo usuário admin. Após fazer login novamente, você verá:
- 2 Contas bancárias
- 1 Cartão de crédito
- 5 Transações
- 5 Categorias
- 1 Meta financeira
- 1 Investimento
- 1 Veículo
- 1 Reforma
- 1 Viagem

## Preciso fazer isso toda vez?

**NÃO!** Isso foi necessário apenas uma vez por causa da migration. Após fazer logout/login, você não precisará fazer isso novamente.
