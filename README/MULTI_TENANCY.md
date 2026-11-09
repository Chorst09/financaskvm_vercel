# Famílias isoladas por schema

Implementação para PostgreSQL e Prisma 5.22. Nenhuma migração deve ser executada automaticamente durante uma requisição financeira. O provisionamento aplica uma migração SQL versionada, gerada pelo Prisma, dentro de uma transação PostgreSQL; não inicia subprocessos `prisma db push` no servidor web.

## Organização

- `prisma/schema.prisma`: cadastro central em `public`, autenticação em `auth` e modelos financeiros legados mantidos para transição.
- `prisma/tenant/schema.prisma`: somente tabelas financeiras, sem `@@schema`. Gera `src/generated/tenant-client`, ignorado pelo Git.
- `public.families`: `schemaName` único, `planStatus`, `planExpiresAt`, `provisioningStatus` e `schemaVersion`.
- `public.users`: `familyId` e `familyRole` (`ADMIN` ou `MEMBER`). O campo anterior `role` continua representando o papel **global da plataforma**. Um ADMIN familiar recebe `role = user`; ele não ganha acesso à administração global.
- `pluggy_items` permanece central como diretório de conexões do provedor. As transações importadas ficam no schema familiar.

`schemaName` e `familyId` são opcionais somente para preservar contas legadas. O cadastro novo sempre cria os dois. O formato aceito é `family_` seguido de 32 caracteres hexadecimais, derivado de UUID gerado pelo servidor.

## Cadastro e provisionamento

`POST /api/auth/register` (público):

```json
{
  "familyName": "Família Silva",
  "name": "Ana Silva",
  "email": "ana@example.com",
  "password": "uma-senha-forte",
  "planId": "trial"
}
```

`familyName` é opcional para compatibilidade com o formulário existente. Sem ele, o nome é derivado do nome do administrador. `planId` também é opcional; um ID de plano pago deve existir e estar ativo. Senhas têm no mínimo oito caracteres e no máximo 72 bytes UTF-8, limite do bcrypt.

`provisionFamily()` cria a família, executa `CREATE SCHEMA`, aplica `0001_initial/migration.sql`, cria o ADMIN com hash bcrypt e marca o schema como pronto. Tudo ocorre na mesma transação: falhas de DDL, email duplicado ou erro ao criar licença desfazem também a criação do schema. Novos cadastros Google usam o mesmo serviço.

O comportamento comercial existente foi preservado: sete dias de trial, com licença pendente quando há plano pago selecionado. O cliente não pode declarar o plano como pago. Os webhooks existentes, após validarem o pagamento, sincronizam o estado familiar por `syncFamilyPlanForOwner()`. ADMIN pode renovar mesmo com plano expirado; MEMBER não pode iniciar a gestão de pagamento.

## Membros

### Interface

- **Administração → Gerenciar Famílias** (`/admin/families`): acesso exclusivo do MASTER, que corresponde ao papel global existente `role = admin`. Permite buscar famílias por nome/email, criar família com administrador e trial, consultar membros, editar nome/status/vencimento do plano e suspender/reativar membros. Alterações concorrentes nos dados da família retornam conflito para evitar sobrescritas.
- **Gerenciar Usuários** agora mostra o vínculo e o papel familiar, com link direto para a família. O papel MASTER continua independente do papel de administrador familiar.
- **Minha família** (`/family`): mostra nome, acesso ao plano e membros. O ADMIN familiar pode adicionar novos familiares; MEMBER tem consulta. A ativação manual de planos é exclusiva do MASTER.

As APIs administrativas revalidam o papel global e o status do usuário no banco em cada requisição. O MASTER mantém acesso à administração mesmo quando sua própria família está com o plano suspenso. Nenhuma destas telas exclui famílias, usuários ou registros financeiros. Contas já existentes não são transferidas automaticamente entre famílias.

As mudanças de status/vencimento feitas na gestão familiar alteram o acesso da família; não criam cobranças nem alteram o histórico de licenças e pagamentos.

`GET /api/family/members`: lista os membros da família do ADMIN autenticado.

`POST /api/family/members`: adiciona MEMBER com acesso financeiro completo:

```json
{
  "name": "Bruno Silva",
  "email": "bruno@example.com",
  "password": "outra-senha-forte"
}
```

O endpoint usa a sessão NextAuth e relê o vínculo no banco. O corpo não aceita `familyId`, `schemaName` ou `role`. Retorna 401 sem sessão, 403 para MEMBER/plano bloqueado e 409 para email duplicado. A resposta nunca contém senha ou hash. O familiar entra pelo login existente.

## Acesso financeiro

```ts
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/api-session';

// Em uma API Route ou Server Action Node.js autenticada:
// delegates financeiros resolvem a família automaticamente.
const user = await getSessionUser();
if (!user) throw new Error('Não autenticado');
const transactions = await prisma.transaction.findMany({
  // Necessário enquanto também houver contas legadas em public.
  where: { userId: user.id },
  orderBy: { date: 'desc' },
});
```

O JWT/sessão contém `familyId`, `familyRole` e `schemaName`, preenchidos a partir do banco. Esses valores ajudam a interface, mas a autorização relê usuário, vínculo, papel, status e validade do plano antes de selecionar o cliente. Cabeçalhos, corpo da requisição e alterações enviadas a `session.update()` não escolhem o tenant. O middleware Edge continua sem conectar ao PostgreSQL.

`prisma` é a fachada compatível com as rotas existentes. Delegates financeiros usam o cliente tenant; delegates centrais permanecem centrais. Dentro do schema isolado, os filtros legados `where.userId` deixam de restringir os dados ao criador. O `userId` gravado continua identificando o autor. Referências a categoria/conta/cartão são resolvidas no mesmo schema. `prisma.$transaction(async tx => ...)` mantém as operações financeiras na mesma transação e conexão; use essa forma interativa, não uma lista de promessas.

O adaptador SQL legado (`d1-client.ts`, que já executava PostgreSQL) também passa pela seleção familiar. Nomes conhecidos de tabelas financeiras são qualificados com o schema validado. Predicados legados de propriedade passam a selecionar usuários da mesma família, preservando parâmetros SQL. SQL novo deve preferir o Prisma tipado. Não use a fachada como um interpretador genérico de SQL: a compatibilidade cobre o SQL estático existente, não SQL fornecido pelo usuário.

Cada operação libera seu Prisma Client em `finally`. Há limite de dez conexões tenant simultâneas e fila limitada por processo. Considere o número de processos PM2 ao dimensionar o PostgreSQL. Isso evita acumular um pool permanente por família; pode haver custo de abrir conexões. Um pool externo pode ser adotado após medir a carga.

`centralPrisma` é reservado para autenticação, cadastro, pagamentos e operações administrativas internas. Não use seus delegates/relações financeiros para atender famílias novas. Não importe o cliente gerado no browser.

Enquanto houver modo legado, preserve os filtros por usuário nas rotas financeiras: eles continuam obrigatórios para contas em `public`. A fachada só amplia esses filtros quando há um schema familiar privado validado.

Jobs sem sessão devem usar `withUserFinancialPrisma()` com um usuário obtido de um vínculo persistido e confiável. A sincronização Pluggy e as consultas do cron de lembretes WhatsApp foram adaptadas dessa forma. Novos jobs e relatórios globais precisam iterar explicitamente pelas famílias; não devem depender do modo legado ou de um schema recebido do webhook. Audite jobs antigos que ainda consultem finanças sem sessão antes de habilitá-los para famílias provisionadas.

## Preparação e migração de contas existentes

Nenhum comando abaixo foi aplicado ao banco de produção por esta implementação.

1. Faça backup completo e valide a restauração em homologação.
2. Gere os dois clientes: `npm run db:generate`.
3. Aplique a migração central revisada: `npx prisma migrate deploy`. Confira o histórico/baseline do ambiente antes de usar esse comando; bancos instalados anteriormente com `db push` podem exigir baseline.
4. Contas antigas continuam no modo legado (`familyId = null`). Para converter uma família existente, pause as escritas e execute:

```sh
npm run db:tenant:migrate-legacy -- FAMILY_ID ADMIN_USER_ID --backup-confirmed
```

O comando exige uma família existente em `family_members`, impede usuários já vinculados a outro tenant ou com múltiplas famílias, copia as tabelas na ordem das dependências e só então altera o vínculo dos usuários. A cópia e a troca são transacionais. Conflitos ou referências entre famílias causam rollback. Os registros públicos originais permanecem para recuperação; após validar a migração e o backup, planeje sua limpeza separadamente.

Para uma conta individual sem família, o serviço interno `migrateLegacyUser(userId, familyName)` cria a família, seu vínculo e a cópia financeira na mesma transação. Ele recusa contas já vinculadas. Não é um endpoint público: a execução é feita por um operador, após backup e com a aplicação pausada. Senha, licença e papel global não são alterados.

A migração bloqueia gravações nas tabelas envolvidas durante a operação e compara todos os valores copiados com `EXCEPT ALL` nas duas direções antes de trocar o vínculo. Instalações antigas com nomes equivalentes em `snake_case` são reconhecidas; campos novos opcionais ausentes recebem `NULL`. Colunas populadas sem mapeamento ou campos obrigatórios ausentes interrompem a operação com rollback, para revisão manual. A aplicação precisa permanecer pausada até a conclusão para impedir gravações de requisições antigas após a troca.

Não execute `db push` no schema central para tentar mover tabelas existentes. Não remova os modelos legados enquanto houver contas não convertidas. A cópia é por família completa, nunca por uma seleção de usuários enviada pelo browser.

## Evolução e segurança operacional

- O usuário PostgreSQL usado no provisionamento precisa criar schemas/tabelas, sem ser superusuário. Restrinja credenciais de migração e separe o provisionador do runtime quando a operação exigir menor privilégio. A seleção de schema feita pela aplicação não substitui ACLs PostgreSQL contra acesso direto com credenciais do servidor.
- Nunca interpole identificadores externos em SQL. `assertSchemaName()` é obrigatório para nomes de schemas. Valores usam parâmetros.
- Novas entidades financeiras entram no schema tenant, na lista `financialModels`/`financialTables` e nas migrações versionadas; relações entre entidades financeiras ficam dentro do tenant. O cadastro de usuários continua central.
- Para uma versão nova do schema: gere/revise o SQL a partir do schema tenant com `prisma migrate diff`, teste em schemas descartáveis, aplique em todos os tenants em lotes controlados e atualize `schemaVersion` somente após sucesso. Não edite a migração inicial depois de aplicada em um ambiente real. O código recusa versões incompatíveis; organize implantação e migrações para evitar indisponibilidade.
- Mantenha verificação de pagamento/autenticidade nos webhooks. Só eventos confirmados podem ativar `FamilyPlanStatus.ACTIVE`.
- Não registre URLs com credenciais, senhas, hashes ou dados financeiros em logs. Aplique limites de requisições no proxy aos endpoints de cadastro/login/membros e use HTTPS.
- Backup de uma família precisa incluir seu schema e os vínculos centrais necessários. Restauração exige conferir IDs e relações centrais. Backup global continua exclusivo do administrador da plataforma.
- Convites antigos de `SharedAccess` continuam sendo uma funcionalidade legada; eles não concedem acesso a outro schema. Use a gestão de membros para famílias provisionadas.

## Verificação

```sh
npm run typecheck
npm test
npm run test:tenancy
```

Teste integrado: prepare um PostgreSQL **descartável em localhost, em porta diferente de 5432**, aplique o schema central nesse banco e inicie o Next local apontando para ele. Use as mesmas variáveis de banco nos dois processos e desative integrações externas. Defina `TENANCY_TEST_ISOLATED=1` no Next de testes para usar `.next-tenancy-tests`, permitindo manter o servidor local habitual aberto. Depois:

```sh
RUN_TENANCY_INTEGRATION=1 TENANCY_TEST_URL=http://localhost:3059 npm run test:tenancy:integration
```

O teste verifica login, duas famílias isoladas, leitura e edição por MEMBER, bloqueio da gestão de membros/plano, transação financeira com saldo, rollback de cadastro duplicado, migração legada e suspensão familiar. O script recusa hosts remotos e remove os dados que cria.

Referência: [Prisma multi-schema](https://www.prisma.io/docs/orm/v6/prisma-schema/data-model/multi-schema). Modelos fixados com `@@schema("public")` não mudam de namespace apenas pela URL; por isso há um cliente financeiro separado sem anotações fixas de schema.
