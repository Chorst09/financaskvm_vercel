# Especificacao Tecnica - Planejamento Financeiro

## Objetivo
Criar um modulo **independente** de **Metas Financeiras** para concentrar:
- planejamento de **gastos/despesas futuras** (e receitas) por mes e categoria;
- comparacao **planejado x realizado** quando o mes acontecer;
- organizacao por “planejamentos” (ex: Troca de carro, Viagem, Tratamento).

## Relacao com Metas Financeiras
- **Metas Financeiras** (`/financial-goals`): modulo de **economia/poupanca** (saldo guardado) com historico de aportes/retiradas.
- **Planejamento Financeiro** (`/planejamento-financeiro`): modulo de **despesas futuras** (orcamento) e acompanhamento planejado x realizado.

## Escopo (MVP proposto, a validar)
Implementado (v1):
1. Criacao/edicao/exclusao de um "Planejamento" (ex: "Troca de carro").
2. Definicao de orcamento mensal por categoria (por mes, por plano).
3. Comparacao planejado x realizado usando transacoes do mes.

Pendencias (proximo passo):
- Integracao com previsoes (planejar itens detalhados com vencimentos/parcelas).
- Visao multi-mes (timeline do planejamento) e alertas de estouro de orcamento.

## Entidades (sugestao)
### Plano (`financial_plans`)
- `id` (PK)
- `userId` (FK)
- `name`
- `startMonth` (YYYY-MM)
- `endMonth` (YYYY-MM, opcional)
- `status` (`draft` | `active` | `archived`)
- `createdAt`, `updatedAt`

### Orcamento Mensal (`financial_plan_budgets`)
- `id` (PK)
- `planId` (FK -> `financial_plans.id`)
- `month` (YYYY-MM)
- `categoryId` (FK -> categories)
- `plannedAmount`
- `notes` (opcional)
- `createdAt`, `updatedAt`

### Regras/Alocacao (`financial_plan_allocations`)
- `id` (PK)
- `planId` (FK)
- `month` (YYYY-MM)
- `bucket` (`goals` | `investments` | `emergency` | `other`)
- `plannedAmount` (valor fixo) **ou** `plannedPercent` (percentual)
- `createdAt`, `updatedAt`

## Pendencias de definicao (para fechar antes de implementar)
- Planejamento e por usuario ou por familia?
- O orcamento usa categorias existentes ou cria "categorias do plano"?
- Aderencia do plano: comparar contra transacoes reais (status completed) ou incluir pendentes?
- Como o Planejamento conversa com Previsoes/Previsto x Realizado (evitar sobreposicao)?

## API (rotas implementadas)
- `GET /api/financial-plans` (listar planos)
- `POST /api/financial-plans` (criar plano)
- `PUT /api/financial-plans/[id]` (atualizar plano)
- `DELETE /api/financial-plans/[id]` (remover plano)
- `GET /api/financial-plans/[id]/budgets?month=YYYY-MM` (listar orcamentos do mes)
- `POST /api/financial-plans/[id]/budgets` (criar/atualizar item por categoria)
- `DELETE /api/financial-plans/[id]/budgets/[budgetId]` (remover item)
