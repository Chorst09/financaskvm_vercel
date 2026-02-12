-- Limpar planos existentes (se houver)
DELETE FROM license_plans;

-- Inserir novos planos
INSERT INTO license_plans (id, name, "displayName", "durationDays", price, "isActive", features, "createdAt", "updatedAt")
VALUES 
  (
    'plan_monthly',
    'monthly',
    'Mensal',
    30,
    29.90,
    true,
    ARRAY['Acesso completo', 'Suporte por email', 'Atualizações automáticas'],
    NOW(),
    NOW()
  ),
  (
    'plan_quarterly',
    'quarterly',
    'Trimestral',
    90,
    82.50,
    true,
    ARRAY['Acesso completo', 'Suporte por email', 'Atualizações automáticas', 'Economia de R$ 2,40/mês'],
    NOW(),
    NOW()
  ),
  (
    'plan_semiannual',
    'semiannual',
    'Semestral',
    180,
    152.40,
    true,
    ARRAY['Acesso completo', 'Suporte por email', 'Atualizações automáticas', 'Economia de R$ 4,50/mês'],
    NOW(),
    NOW()
  ),
  (
    'plan_annual',
    'annual',
    'Anual',
    365,
    286.80,
    true,
    ARRAY['Acesso completo', 'Suporte por email', 'Atualizações automáticas', 'Economia de R$ 6,00/mês', 'MELHOR PREÇO'],
    NOW(),
    NOW()
  );

-- Verificar planos criados
SELECT 
  id,
  "displayName",
  "durationDays",
  price,
  ROUND(price / ("durationDays" / 30.0), 2) as "preço_mensal",
  ROUND(29.90 - (price / ("durationDays" / 30.0)), 2) as "economia_mensal"
FROM license_plans
ORDER BY "durationDays";
