# Preparar e restaurar o backup JSON no iContainer Cloud

Arquivo analisado: `Backup/financas-zen-backup-2026-10-29-10-26-38.json`.

## O que o arquivo contém

É um backup de dados financeiros de um usuário (formato 3.0). Não contém DDL, usuários/senhas, sessões OAuth, famílias, planos comerciais de licença ou configurações do servidor. Não substitui um dump integral PostgreSQL. O destino deve ter usuário/família previamente cadastrados; a restauração mantém a autenticação e o plano de acesso do destino.

| Coleção | Tabela | Registros |
| --- | --- | ---: |
| transactions | transactions | 247 |
| forecastItems | forecast_items | 472 |
| bankAccounts | bank_accounts | 2 |
| creditCards | credit_cards | 3 |
| vehicles | vehicles | 1 |
| vehicleExpenses | vehicle_expenses | 34 |
| financialGoals | financial_goals | 1 |
| categories | categories | 13 |
| financialPlans | financial_plans | 2 |
| financialPlanBudgets | financial_plan_budgets | 1 |
| familyFinancialPlannings | family_financial_plannings | 1 |
| vehicleHistory | vehicle_history | 1 |
| **Total** | **12 tabelas com dados** | **778** |

`customCategories` repete `categories`; não deve ser importado duas vezes. As demais coleções estão vazias. Todos os vínculos a contas, cartões, categorias, veículos e planos presentes neste arquivo foram encontrados no próprio backup.

Os schemas Prisma atuais já contêm as colunas do arquivo. A correção necessária estava no importador, que omitiria dados como limites/fechamento de cartão, agência/limite de conta, `paidAt`, metadados Pluggy, placa alternativa e timestamps. Agora os campos escalares são preservados, incluindo anexos e relatórios JSON; apenas `userId` e `familyId` são remapeados para o destino autorizado.

## 1. Criar a estrutura em um banco novo

No painel, configurar PostgreSQL com volume persistente, acesso pela rede do serviço e `DATABASE_URL`. O nome/porta do serviço PostgreSQL do painel precisam ser conferidos; não usar localhost para um banco em outro container.

Foi criado `prisma/bootstrap/empty-database.sql`, com as 36 tabelas centrais do schema atual, índices, chaves estrangeiras, enums e restrições de família. Cada nova família terá suas 24 tabelas financeiras criadas pelo cadastro normal em um schema `family_*` separado.

Em um checkout administrativo da mesma versão, instalar dependências e gerar clientes com `npm ci` e `npm run db:generate`. Definir `DATABASE_URL` no ambiente administrativo, com as credenciais reais fora do repositório. Depois, **somente para uma base nova e vazia**:

```sh
npm run db:bootstrap:empty -- --apply-empty --expect-database NOME_DO_BANCO
```

O comando valida o hash do schema, verifica se a base está vazia e aplica a estrutura em uma única transação. Se houver objetos existentes, ele recusa a execução. Não executar o SQL diretamente sobre o banco atual. Não usar `prisma db push`, reset ou o histórico antigo inteiro de migrations como alternativa automática. Esta instalação por snapshot não marca as migrations históricas como aplicadas: futuras mudanças precisam ser revisadas para esse estado inicial, sem executar `prisma migrate deploy` indiscriminadamente.

Para regenerar o SQL após uma alteração futura em `prisma/schema.prisma`, usar `npm run db:bootstrap:generate` e revisar a diferença antes de publicar.

O Dockerfile oferece o target opcional `admin`, com Prisma CLI, tsx e ferramentas administrativas. É uma tarefa separada; o serviço web continua usando o target `runner`:

```sh
docker build --target admin -t financaszen:admin .
```

Se utilizar essa imagem para executar o bootstrap, fornecer a rede do banco e as variáveis por configuração do painel ou arquivo privado no host. O comando da tarefa é `node tools/database/bootstrap-empty.mjs --apply-empty --expect-database NOME_DO_BANCO`. Nunca deixar a tarefa administrativa como processo web.

## 2. Cadastrar o destino e restaurar

Após publicar a aplicação ligada à nova base, criar a conta/família pela tela de cadastro, entrar nessa conta e selecionar o JSON na função de restaurar backup. Na primeira restauração, manter a mesclagem padrão. O arquivo permanece privado: não colocá-lo em `public/`, no Git ou dentro da imagem Docker.

O schema de destino vem da sessão e do cadastro atual. O `familyId` antigo do JSON nunca define o schema. A aplicação restaura as tabelas na ordem das dependências e só confirma sucesso após o commit. Qualquer erro reverte toda a transação, inclusive uma limpeza solicitada antes da importação. IDs existentes de outro usuário e vínculos externos ao destino são rejeitados. A limpeza também é recusada se afetaria dados compartilhados de outra pessoa.

Reimportar o mesmo arquivo no mesmo destino atualiza os mesmos IDs, sem duplicá-los. Em mesclagem, registros que não estão no backup permanecem no banco. A opção de substituir remove os registros do usuário de destino dentro da mesma transação; não deve ser usada sem backup dos dados atuais.

O painel/proxy precisa aceitar o tamanho do JSON (aproximadamente 661 KiB neste arquivo) e aguardar a restauração. O timeout da transação é 120 segundos.

Alternativa administrativa, inicialmente apenas para conferir o arquivo, sem conectar ao banco:

```sh
npm run backup:restore -- --file /caminho/privado/backup.json
```

Para aplicar em uma conta já criada, com `DATABASE_URL` definida no ambiente:

```sh
npm run backup:restore -- --file /caminho/privado/backup.json --user-id ID_DO_USUARIO_DESTINO --apply --expect-database NOME_DO_BANCO
```

Na imagem administrativa, usar `node --import tsx tools/database/restore-json.ts` com os mesmos argumentos. Disponibilizar o JSON à tarefa por um volume privado somente de leitura. A ferramenta administrativa usa mesclagem e valida estado do usuário/família; não restaura senhas, permissões de plataforma ou licenças a partir do JSON.

## Verificação

O ensaio local usa um PostgreSQL 15 descartável, nunca a VPS. Com uma base nova chamada `icp_restore_test` em porta local diferente de 5432, definir `DATABASE_URL` e executar:

```sh
RUN_BACKUP_REHEARSAL=1 npm run test:backup:integration -- Backup/financas-zen-backup-2026-10-29-10-26-38.json
```

Resultado: restauração dos 778 registros nas 12 tabelas, comparação de todos os campos do arquivo, reimportação sem alterações, substituição preservando os valores e rollback integral de falha após limpeza. Também foram conferidos isolamento entre famílias, rejeição de colisões de proprietário/vínculos indevidos, proteção contra exclusão em cascata de dados compartilhados e restauração legada em `public`. O bootstrap recusou corretamente uma segunda execução na base preenchida.

Também passou o ensaio pela API autenticada da imagem Docker em modo de produção: login via NextAuth, importação do JSON e reexportação, com comparação de todos os campos dos 778 registros. `npm test` passou com 49 testes, `npm run test:tenancy` com 5, e o TypeScript passou. As imagens web e administrativa foram compiladas em Linux ARM64 local; construir no painel para a arquitetura da VPS.

A restauração na VPS não foi executada. O backup é datado de 29/10/2026: ele só recupera o estado contido nesse arquivo, não os lançamentos posteriores.
