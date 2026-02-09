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
1. Criacao de um "Plano" (ex: "Plano 2026", ou por trimestre).
2. Definicao de orcamento mensal (receitas/despesas) por categoria.
3. Definicao de "capacidade de poupanca" mensal e prioridades.
4. Recomendacao de alocacao:
   - exibir sugestao de quanto aportar em cada frente (Metas, Investimentos, Reserva, etc.);
   - **sem** efetuar movimentacoes automaticamente.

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
- `type` (`income` | `expense`)
- `plannedAmount`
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

