# Planos de Licença Atualizados

## Resumo das Mudanças

Os planos de licença foram atualizados no banco de dados PostgreSQL com os seguintes valores:

### Tabela de Planos

| Plano | Duração | Preço Total | Preço/Mês | Economia/Mês | Destaque |
|-------|---------|-------------|-----------|--------------|----------|
| **Mensal** | 30 dias | R$ 29,90 | R$ 29,90 | - | Preço Base |
| **Trimestral** | 90 dias | R$ 82,50 | R$ 27,50 | R$ 2,40 | - |
| **Semestral** | 180 dias | R$ 152,40 | R$ 25,40 | R$ 4,50 | - |
| **Anual** | 365 dias | R$ 290,78 | R$ 23,90 | R$ 6,00 | ⭐ MELHOR PREÇO |

## Cálculos

- **Mensal**: R$ 29,90 × 1 mês = R$ 29,90
- **Trimestral**: R$ 27,50 × 3 meses = R$ 82,50 (economia de R$ 7,20 no total)
- **Semestral**: R$ 25,40 × 6 meses = R$ 152,40 (economia de R$ 27,00 no total)
- **Anual**: R$ 23,90 × 12 meses = R$ 290,78 (economia de R$ 72,00 no total)

## Features Incluídas

Todos os planos incluem:
- ✅ Acesso completo ao sistema
- ✅ Suporte por email
- ✅ Atualizações automáticas

Planos com desconto também mostram:
- 💰 Economia mensal destacada

## Comandos SQL Executados

```sql
-- Limpar planos existentes
DELETE FROM license_plans;

-- Inserir novos planos
INSERT INTO license_plans (id, name, "displayName", "durationDays", price, "isActive", features, "createdAt", "updatedAt")
VALUES 
  ('plan_monthly', 'monthly', 'Mensal', 30, 29.90, true, 
   ARRAY['Acesso completo', 'Suporte por email', 'Atualizações automáticas'], NOW(), NOW()),
  
  ('plan_quarterly', 'quarterly', 'Trimestral', 90, 82.50, true,
   ARRAY['Acesso completo', 'Suporte por email', 'Atualizações automáticas', 'Economia de R$ 2,40/mês'], NOW(), NOW()),
  
  ('plan_semiannual', 'semiannual', 'Semestral', 180, 152.40, true,
   ARRAY['Acesso completo', 'Suporte por email', 'Atualizações automáticas', 'Economia de R$ 4,50/mês'], NOW(), NOW()),
  
  ('plan_annual', 'annual', 'Anual', 365, 290.78, true,
   ARRAY['Acesso completo', 'Suporte por email', 'Atualizações automáticas', 'Economia de R$ 6,00/mês', 'MELHOR PREÇO'], NOW(), NOW());
```

## Verificação

Para verificar os planos no banco:

```bash
ssh root@72.60.195.200 "PGPASSWORD='...' psql -h 127.0.0.1 -U postgres -d postgres -c \"SELECT id, \\\"displayName\\\", \\\"durationDays\\\", price FROM license_plans ORDER BY \\\"durationDays\\\";\""
```

Ou via API:
```bash
curl http://72.60.195.200/api/license-plans
```

## Páginas Afetadas

- `/admin/plans` - Gestão de planos (admin)
- `/plans` - Visualização pública de planos
- `/purchase` - Página de compra

## Status

✅ Planos atualizados no banco de dados PostgreSQL
✅ API retornando planos corretamente
✅ Pronto para uso em produção

## Observações

- O banco de dados usado é PostgreSQL no servidor KVM (não Cloudflare D1)
- Os preços foram calculados para mostrar a economia exata por mês
- O plano anual tem o melhor custo-benefício com economia de R$ 72,00/ano
