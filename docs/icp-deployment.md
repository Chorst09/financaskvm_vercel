# Publicação pelo painel ICP / Integrator

Revisão de 20/11/2026. Painel informado: `https://vps8561.panel.icontainer.cloud:2090/containers/container` (iContainer Cloud). A versão do painel e a porta/configuração do container existente ainda precisam ser confirmadas. O acesso autenticado ao painel não estava disponível nesta sessão. Os campos abaixo são o contrato da aplicação; os nomes dos menus dependem do painel. Esta preparação não altera a instalação SSH/PM2 existente.

## Configuração do serviço existente

| Campo | Valor |
| --- | --- |
| Contexto de build | raiz do repositório (`.`) |
| Método | Dockerfile |
| Arquivo | `Dockerfile` |
| Target final | `runner` (padrão) |
| Porta interna | `3000` |
| Interface | `0.0.0.0` |
| Comando | manter `node server.js` da imagem |
| Health check | HTTP GET `/api/health`, resposta JSON com status `ok`, sem redirect |
| Reinício | `unless-stopped` ou equivalente |
| Domínio | domínio HTTPS configurado no proxy do painel |

O projeto principal reúne frontend e APIs em Next.js. A pasta `backend/` não é o serviço deste Dockerfile. Não usar exportação estática, PM2 dentro do container ou workflow SSH para esta publicação. O compose da raiz contém apenas um PostgreSQL auxiliar; não substitui a configuração do serviço existente. Não o execute sobre o banco atual.

Se o container estiver configurado com outra porta, ajustar `PORT` e o destino do proxy juntos. `EXPOSE` não publica portas no host. O proxy deve encaminhar Host e X-Forwarded-Proto corretamente, terminar TLS e permitir corpos de requisição compatíveis com importações/backups. Não montar um volume vazio sobre `/app`, `.next` ou `public`, pois isso oculta os arquivos compilados.

## Ambiente

Usar `.env.production.example` como referência e cadastrar os valores secretos diretamente no painel.

Obrigatórias: `DATABASE_URL`, `NEXTAUTH_URL` e `NEXTAUTH_SECRET`. `NEXTAUTH_URL` deve ser a URL HTTPS final. Manter o segredo NextAuth existente durante uma migração se quiser preservar sessões. Usar `NODE_ENV=production`, `PORT=3000` e `HOSTNAME=0.0.0.0`. Não habilitar `SKIP_ENV_VALIDATION`, `CI` ou `SKIP_TSC` no runtime.

`DATABASE_URL` aponta ao PostgreSQL real pela rede acessível ao container. `localhost` refere-se ao próprio container, não ao host nem ao serviço PostgreSQL separado. Senhas na URL precisam de percent-encoding. Conferir TLS conforme o servidor. O usuário do banco precisa acessar `auth`, `public` e todos os schemas `family_*`; o cadastro de famílias cria schemas e tabelas e exige permissão CREATE no banco. O runtime calcula as URLs por família a partir de `DATABASE_URL`; `TENANT_DATABASE_URL` só é necessária para comandos Prisma específicos.

Configurar `CRON_SECRET` para agendamentos; `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` para OAuth; Resend para recuperação de senha/e-mails; Mercado Pago para cobranças; Pluggy para Open Finance. Outras integrações estão no template. Não configurar D1: o runtime atual usa PostgreSQL, inclusive o adaptador chamado `d1-client.ts`.

Valores `NEXT_PUBLIC_*` são incorporados durante o build, portanto devem ser enviados como **build arguments**, além de qualquer configuração de runtime. O Dockerfile declara os valores públicos de Google, Maps, Mercado Pago, Nominatim e OSRM usados pela aplicação. Modificá-los exige reconstruir a imagem. Nunca enviar segredos como build arguments. Restringir chaves públicas do Google ao domínio/API necessários.

No Google Cloud, revisar a origem HTTPS e o callback `https://SEU-DOMINIO/api/auth/callback/google`. Revisar também URLs de retorno do calendário, webhooks Mercado Pago/Pluggy e URLs de e-mail se o domínio mudar.

## Banco, dados e migrações

A imagem gera os dois clientes Prisma no Linux e inclui os SQLs necessários para provisionar famílias. Ela não aplica migrations ao iniciar.

Preferir restaurar uma cópia consistente do banco completo existente em homologação, preservando `auth`, `public`, schemas de todas as famílias e `_prisma_migrations`. Validar usuários, permissões, planos e contagens antes do corte. Para criar uma base vazia compatível e restaurar o JSON de 29/10/2026, seguir [icp-backup-restoration.md](icp-backup-restoration.md). Foi adicionado um bootstrap completo validado; o histórico legado não deve ser aplicado automaticamente sobre essa instalação.

Consultar `prisma migrate status` em um checkout administrativo da mesma revisão, após configurar o ambiente e instalar dependências. Revisar pendências em uma cópia restaurada. Não usar `db push`, reset, seed ou baseline automático sobre a base real. O runner standalone não oferece o Prisma CLI como interface de administração. A alteração do banco deve ser uma etapa controlada, com backup validado e plano de retorno, separada da criação do container.

O banco deve ter armazenamento persistente e backup fora do container. Conferir também uploads/arquivos que existam no servidor atual antes da migração. A API de backup PostgreSQL usa `pg_dump`; a imagem inclui o cliente 15 do Debian bookworm. Confirmar que a versão é compatível com o servidor. Para servidor mais recente, ajustar o cliente antes de depender dessa função. Não montar o socket Docker para tentar usar o fallback da API.

Agendar externamente, se utilizados, `/api/cron/check-licenses` e `/api/cron/whatsapp-reminders` com `Authorization: Bearer CRON_SECRET`. Não há agendador embutido na imagem. Manter só uma execução ativa durante a migração para evitar duplicidade.

## Limpeza necessária antes de enviar o repositório

Foram identificados arquivos já rastreados como `.env.production.server`, `.env.remote`, `.env.production.local.backup`, `.env.local.test`, `backup-complete.json`, `debug-backup-*.json`, `backup-d1-*.json` e `public/Backup/`. Não imprimir seu conteúdo em logs nem publicar esses arquivos. As regras novas do Git não removem arquivos previamente rastreados e não apagam o histórico. Revisar a remoção do índice mantendo uma cópia privada, verificar o histórico e substituir credenciais reais que tenham sido expostas. A senha fixa do compose foi substituída por variável obrigatória.

A `.dockerignore` permite somente entradas de compilação e exclui ambientes, backups públicos e clientes gerados localmente. Isso protege a nova imagem, mas não limpa o repositório nem instalações antigas. As páginas HTML de diagnóstico/restauração em `public/` também merecem revisão antes da exposição; esta tarefa não foi uma auditoria completa de autorização de todas as APIs.

## Validação e troca

1. Construir no painel ou em Linux da arquitetura do servidor: `docker build -t financaszen:REVISAO .`. Para valores públicos, acrescentar os `--build-arg` correspondentes. O build executa geração Prisma, typegen, TypeScript e Next.js; não precisa acessar o banco real. O limite de heap padrão é 3072 MB; o consumo total também inclui outros processos. Ajustar `BUILD_NODE_OPTIONS` e recursos do builder conforme necessário.
2. Testar uma instância de homologação com cópia do banco e ambiente real. Conferir health, login/senha, CSRF, arquivos estáticos, listagens financeiras, criação de família e isolamento entre famílias, backups e integrações utilizadas. Health é apenas disponibilidade do processo e não comprova conexão/esquema do banco.
3. Fazer backup final com gravações controladas e preservar a imagem/configuração anteriores. Se o banco for migrado, evitar gravações simultâneas nos dois servidores e sincronizar o último estado antes do corte.
4. Só encaminhar o domínio para a nova instância após os testes. Validar HTTPS, cookies, callback OAuth, APIs autenticadas, JS/CSS e webhooks no domínio final.
5. Em caso de falha, retornar à imagem/configuração e ao roteamento anteriores. Retornar a imagem não desfaz alterações de banco; uma restauração exige reconciliar gravações posteriores ao backup.

## Fontes técnicas

- Next.js standalone: https://nextjs.org/docs/app/api-reference/next-config-js/output
- Containers Next.js: https://docs.docker.com/guides/nextjs/

## Verificações desta revisão

- `npm test`: 46 testes passaram.
- `npm run test:tenancy`: 5 testes passaram.
- A instalação limpa dentro do Docker reportou 76 vulnerabilidades, incluindo dependências de desenvolvimento. A consulta `npm audit --omit=dev` confirmou 52 no grafo de dependências de produção: 27 moderadas, 19 altas e 6 críticas. Entre as dependências diretas, Next.js e NextAuth foram classificados como críticos e Zod como alto. O grafo de produção não equivale exatamente aos módulos copiados pelo tracing standalone, e o número não comprova explorabilidade, mas é pendência para liberação. Revisar atualizações compatíveis e retestar antes de publicar; `npm audit fix --force` não foi executado.
- `docker build -t financaszen:icp-review .`: passou em Linux ARM64 no Docker local; geração dos dois clientes Prisma, TypeScript e Next.js 16.1.6 concluídos. A VPS deve reconstruir a imagem para sua arquitetura (não enviar a imagem ARM64 para uma VPS AMD64).
- Smoke test em container descartável, UID 1001 e ambiente fictício: `/api/health`, `/`, `/auth/signin`, `/api/auth/csrf` e um chunk JavaScript responderam 200; `/dashboard` sem sessão redirecionou para login.
- Conferido dentro da imagem: sem `.env*` na raiz e sem `public/Backup`; presentes os dois clientes Prisma e o SQL inicial dos tenants.
- Compose validado sem iniciar serviços; `git diff --check` passou. Os testes não acessaram o banco real nem validaram login autenticado e integrações.
- VPS, painel, domínio e banco reais: não alterados nesta revisão.
