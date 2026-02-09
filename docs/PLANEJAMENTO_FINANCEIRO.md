# Especificacao Tecnica - Planejamento Financeiro (Metas)

## Objetivo
Permitir que o usuario cadastre e acompanhe objetivos financeiros de curto, medio e longo prazo (ex: troca de carro, tratamento dentario, compra de imovel, viagem), incluindo historico de aportes/retiradas e indicadores de progresso.

## Escopo (MVP)
- CRUD de metas financeiras.
- Registro de transferencias (aporte e retirada) por meta.
- Calculo de progresso e valor mensal necessario para bater a meta ate a data limite.
- Suporte a multiplas metas em paralelo (concorrencia de saldo tratada como recomendacao, nao como "reserva travada").

## Entidades e Atributos

### Meta Financeira (`financial_goals`)
Campos recomendados (implementados no banco):
- `id` (PK, cuid)
- `userId` (FK -> `users.id`)
- `familyId` (FK opcional -> `families.id`)
- `name` (nome do objetivo)
- `description` (detalhes/observacoes, opcional)
- `category` (ex: Saude, Bens, Lazer, opcional)
- `priority` (1..5, default 3)
- `status` (`active` | `paused` | `achieved` | `cancelled`, default `active`)
- `targetAmount` (valor alvo)
- `currentAmount` (saldo atual guardado para a meta; valor denormalizado e atualizado por transferencias)
- `startDate` (data inicial)
- `deadline` (data limite)
- `createdAt`, `updatedAt`

Observacoes:
- `currentAmount` e mantido pela aplicacao e deve refletir o saldo da meta apos aportes/retiradas.
- Para auditoria/historico, as movimentacoes vivem em tabela separada.

### Transferencia da Meta (`financial_goal_contributions`)
Campos recomendados (implementados no banco):
- `id` (PK, cuid)
- `userId` (FK -> `users.id`)
- `goalId` (FK -> `financial_goals.id`)
- `familyId` (FK opcional -> `families.id`)
- `date` (data da movimentacao)
- `type` (`contribution` | `withdrawal`)
- `amount` (sempre positivo)
- `description` (ex: "Aporte mensal", "Retirada emergencia")
- `createdAt`, `updatedAt`

Indices recomendados (implementados):
- `(goalId, date)` para extratos por meta
- `(userId)` para consultas agregadas por usuario
- `(familyId)` opcional

## Regras de Negocio

### Calculo do Valor Mensal Necessario
Definicoes:
- `saldoAtual = currentAmount`
- `pendente = max(0, targetAmount - saldoAtual)`
- `dataBase = max(hoje, startDate)` (se `startDate` for no futuro, usa `startDate`; senao usa `hoje`)
- `mesesRestantes = differenceInMonths(deadline, dataBase) + 1` (se `deadline` < `dataBase`, considera 0)
- `mensalNecessario = (mesesRestantes > 0) ? pendente / mesesRestantes : pendente`

Notas:
- O calculo e "regua" (nao considera rendimento). Versao futura pode considerar taxa de retorno esperada.

### Concorrencia de Saldo Entre Metas
Principio: metas nao "travem" saldo automaticamente. O saldo disponivel do usuario e um so, e as metas competem pelo mesmo fluxo de poupanca.

Abordagem recomendada (MVP):
- Exibir `mensalNecessario` por meta e o total somado das metas `active`.
- Usar `priority` + prazo (urgencia) para sugerir alocacao:
  - Score sugerido: `urgencia = pendente / max(1, mesesRestantes)`
  - Ordenar por `priority` (1 mais alta) e depois por `urgencia` decrescente.
  - Se o usuario informar um "orcamento mensal para metas" (futuro), alocar primeiro o minimo por prioridade e distribuir o restante por score.

### Validacoes
- Retirada (`withdrawal`) nao pode deixar `currentAmount` negativo.
- `deadline` deve ser posterior a `startDate`.
- `priority` em 1..5.
- `status` limitado aos valores suportados.

## Casos de Uso Principais
1. Criar novo planejamento (meta):
   - Informar objetivo, valor alvo, data inicial e limite, categoria/prioridade/status.
   - (Opcional) informar "valor ja guardado" (gera um registro "Saldo inicial" no historico).
2. Adicionar fundos / registrar retirada:
   - Criar transferencia com `type` e `amount`.
   - Atualizar `currentAmount` atomico (increment/decrement) e manter historico.
3. Reajustar meta:
   - Alterar `targetAmount`, `deadline`, `priority`, `status`, `category`, `description`.
   - O historico de transferencias permanece.

## API (Next.js App Router)
Rotas (autenticadas via NextAuth session):
- `GET /api/financial-goals` lista metas do usuario
- `POST /api/financial-goals` cria meta (e "Saldo inicial" se `currentAmount > 0`)
- `GET /api/financial-goals/[id]` busca meta
- `PUT /api/financial-goals/[id]` atualiza meta (nao altera saldo; saldo muda via transferencias)
- `DELETE /api/financial-goals/[id]` remove meta (cascade nas transferencias)
- `GET /api/financial-goals/[id]/contributions` extrato da meta
- `POST /api/financial-goals/[id]/contributions` cria transferencia e atualiza saldo da meta
- `DELETE /api/financial-goals/[id]/contributions/[contributionId]` remove transferencia e reverte saldo
- `GET /api/financial-goals/contributions` lista todas as transferencias do usuario (uso: analytics)

## Modelo Relacional (SQL - sugestao)
Tabela `financial_goals`:
- PK: `id`
- FK: `userId -> users(id)`
- FK opcional: `familyId -> families(id)`

Tabela `financial_goal_contributions`:
- PK: `id`
- FK: `userId -> users(id)`
- FK: `goalId -> financial_goals(id)` (ON DELETE CASCADE)
- FK opcional: `familyId -> families(id)`

## Consideracoes de Fintech/Qualidade
- Moeda/precisao: ideal migrar valores monetarios para `DECIMAL(12,2)` (hoje o projeto usa `Float` em varios pontos).
- Auditoria: considerar soft-delete ou "reversal entries" ao inves de delete fisico para historico contabil (futuro).
- Idempotencia: para integracao com transacoes reais, usar `externalId`/`transactionId` nas transferencias para evitar duplicidade (futuro).

## Deploy / Migracao
- Adicionada migration Prisma: `20260209133200_add_financial_goal_contributions`.
- Em producao, aplicar com `npx prisma migrate deploy` antes de iniciar a aplicacao.

