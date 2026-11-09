# Validação de famílias — 30/10/2026

Executada em Linux ARM64 local, separado da produção, com Node 22, Next.js 16.1.6 e PostgreSQL 16 descartável. O backup consistente de 29/10 foi restaurado novamente. Nenhuma configuração de produção foi carregada; integrações externas ficaram sem credenciais.

## Resultados

- `npm run build`: aprovado, incluindo geração dos dois clientes Prisma, geração de tipos, TypeScript e 124 páginas estáticas.
- `npm test`: 29 testes aprovados.
- `npm run test:tenancy`: quatro testes aprovados.
- Migrações centrais: conteúdo original preservado nas 37 tabelas comparadas.
- Conversão da conta restaurada: comparação das 38 tabelas centrais aprovada; senha, licença e papel global preservados.
- Oito APIs com conteúdo idêntico antes/depois: transações, previsões, contas bancárias, cartões, categorias, veículos, despesas de veículos e histórico de veículos.
- Preservadas 252 transações e 509 previsões. Membro familiar acessou os dados e recebeu bloqueio na administração global.
- Teste integrado contra `next start` em modo de produção: aprovado para login, gestão MASTER, limites ADMIN/MEMBER, isolamento, concorrência, suspensão, migração legada e rollback transacional do provisionamento. O erro de email duplicado no log é intencional nesse teste de rollback.
- 620 arquivos de entrada conferidos por SHA-256 entre o workspace e a cópia compilada.

Relatórios, logs e hashes estão em `Backup/production-validation-20261030/`, ignorado pelo Git e com acesso restrito. `summary.json` registra o resultado; `preservation.json` e `family-data-preservation.json` registram as comparações.

## Limites e próximo deploy

Nada foi publicado e nenhuma permissão do banco de produção foi alterada. A conexão SSH com as chaves locais foi recusada por autenticação nesta sessão. Antes de publicar, restabelecer o acesso e revisar a concessão controlada de criação de schemas ao papel de provisionamento, sem torná-lo superusuário. Executar a preparação e o smoke test da release na arquitetura e no runtime do servidor de destino, mantendo a versão anterior para retorno, conforme `docs/ssh-deployment.md`.

A validação ARM64 não é um pacote de release para um servidor x86-64. Os arquivos gerados e dependências nativas devem ser produzidos para o destino.

## Acesso e permissão de provisionamento — atualização em 30/10

Após autorização explícita, o acesso SSH por senha foi restabelecido. O ambiente efetivo do PM2 usa `chorst` (minúsculo); o papel `Chorst` é distinto. Foi aplicado somente `GRANT CREATE ON DATABASE financaszen TO chorst`, sem conceder superusuário, `CREATEDB` ou `CREATEROLE`.

Na mesma transação da concessão, foi validada a criação de schema e tabela sob `SET LOCAL ROLE chorst`, inserção de um registro e remoção dos objetos de teste. Não restou schema temporário. As APIs locais de CSRF e sessão responderam HTTP 200 após a alteração. Nenhum deploy ou reinício do PM2 foi realizado.

O registro de ACL anterior/posterior, a validação e `rollback.sql` estão no servidor em `/root/financaszen-audit/20261030-schema-create/`, com arquivos acessíveis somente a root. A reversão da concessão é `REVOKE CREATE ON DATABASE financaszen FROM chorst;`. Credenciais não foram registradas neste documento. O servidor foi identificado como Linux x86-64 com Node 20.20.2; permanece necessária a preparação e validação da release nesse destino antes de publicar.

O Docker local estava limitado a 4 GB e esgotou a memória com os serviços já configurados nele. Foi ajustado para 8 GB para concluir esta validação. Os contêineres `fz-validation-app-20261030` e `fz-validation-db-20261030` foram parados após salvar os relatórios; os dados descartáveis permanecem disponíveis para inspeção.
