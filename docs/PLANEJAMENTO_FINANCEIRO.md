# Especificacao Tecnica - Planejamento Financeiro

## Objetivo
Criar um modulo **independente** de **Metas Financeiras** para concentrar:
- definicao de plano (orcamento, capacidade de poupanca, regras);
- simulacoes de cenarios ("what-if") e recomendacoes;
- acompanhamento do plano versus realizado (alto nivel).

## Relacao com Metas Financeiras
- **Metas Financeiras** (`/financial-goals`): acompanha objetivos (ex: trocar de carro) com historico de aportes/retiradas e progresso.
- **Planejamento Financeiro** (`/planejamento-financeiro`): define **quanto** poupar e **como** distribuir (estrategia), sem ser o mesmo CRUD/extrato das metas.

## Escopo (MVP proposto, a validar)
Implementado (v1):
1. Criacao/edicao/exclusao de um "Plano" (ex: "Plano 2026").
2. Definicao de orcamento mensal por categoria (por mes, por plano).
3. Comparacao planejado x realizado usando transacoes do mes.
4. Recomendacao de alocacao para **Metas Financeiras** (baseada em prioridade/urgencia) usando a "Meta de Poupanca Mensal" do plano.

Pendencias (proximo passo):
- Alocacao por buckets (investimentos, reserva, etc.) com regras/percentuais.
- Integracao com previsoes (evitar sobreposicao com Previsto x Realizado).

## Entidades (sugestao)
### Plano (`financial_plans`)
- `id` (PK)
- `userId` (FK)
- `name`
- `startMonth` (YYYY-MM)
- `endMonth` (YYYY-MM, opcional)
- `status` (`draft` | `active` | `archived`)
- `monthlySavingsTarget` (meta de poupanca mensal usada na recomendacao de metas)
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
