# Preparacao para Vercel + Cloudflare D1

Este repositorio ja esta pronto para deploy na Vercel com **PostgreSQL + Prisma**.

## Status real do codigo (03/03/2026)

- Deploy Vercel: pronto.
- Banco atual: Prisma fortemente acoplado a `provider = "postgresql"`.
- D1: **nao compativel diretamente** com a estrutura atual.

### Por que ainda nao e D1-ready

1. O schema Prisma usa recursos de Postgres:
- `schemas = ["auth", "public"]`
- arrays (`String[]`)
- SQL raw com `jsonb`, `TIMESTAMPTZ`, `ON CONFLICT`, schema `public.*`

2. O app usa centenas de chamadas Prisma em rotas API.

3. Cloudflare D1 e SQLite distribuido, com diferencas de SQL/tipos e sem suporte nativo a esse modelo Prisma atual.

## Fase 1 (agora): publicar na Vercel sem quebrar

1. Configure variaveis na Vercel:
- `DATABASE_URL` (PostgreSQL)
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `CRON_SECRET`
- Integracoes opcionais (`RESEND_API_KEY`, Mercado Pago etc.)

2. Deploy:
- importar repo no painel da Vercel
- ou CLI: `vercel deploy --prod`

3. Cron:
- configurado em [`vercel.json`](../vercel.json) para chamar `/api/cron/check-licenses` diariamente as 12:00 UTC.

## Fase 2 (migracao para D1)

Para usar D1 de verdade, planeje uma migracao estrutural:

1. Substituir camada de dados Prisma:
- opcao recomendada: Drizzle ORM + driver D1
- opcao alternativa: SQL direto via API D1

2. Reescrever autenticacao (NextAuth adapter):
- remover dependencia de tabelas Prisma `auth.*`
- criar adapter compativel com D1/SQLite

3. Adaptar schema SQL:
- remover conceitos de multi-schema (`auth/public`)
- substituir tipos e constraints nao compativeis

4. Migrar dados:
- exportar Postgres
- transformar para schema SQLite/D1
- importar em D1

5. Refatorar rotas com SQL raw Postgres (exemplo: webhook Mercado Pago).

6. Testar:
- login/sessao
- pagamentos/webhooks
- backup/importacao
- modulos financeiros completos

## Variaveis D1 (quando iniciar fase 2)

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_D1_DATABASE_ID`
- `CLOUDFLARE_D1_API_TOKEN`

## Referencias oficiais

- Cloudflare D1 docs: https://developers.cloudflare.com/d1/
- D1 REST API: https://developers.cloudflare.com/api/resources/d1/subresources/database/methods/query/
- Vercel Cron jobs: https://vercel.com/docs/cron-jobs
