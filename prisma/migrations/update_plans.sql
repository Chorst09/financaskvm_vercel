-- Atualizar planos existentes com novos valores

-- 1. Mensal (30 dias) - R$ 29,90
UPDATE "public"."license_plans"
SET 
  "displayName" = 'Mensal',
  "durationDays" = 30,
  "price" = 29.90,
  "features" = ARRAY[
    'Acesso completo por 30 dias',
    'Backup automático no Google Drive',
    'Suporte por email',
    'Todas as funcionalidades'
  ]
WHERE "name" = '30_days';

-- 2. Trimestral (90 dias) - R$ 82,50 (R$ 27,50/mês - economia de R$ 2,40/mês)
UPDATE "public"."license_plans"
SET 
  "name" = '3_months',
  "displayName" = 'Trimestral',
  "durationDays" = 90,
  "price" = 82.50,
  "features" = ARRAY[
    'Acesso completo por 3 meses',
    'Backup automático no Google Drive',
    'Suporte prioritário',
    'Todas as funcionalidades',
    'Economia de R$ 2,40 por mês'
  ]
WHERE "name" = '12_months';

-- 3. Semestral (180 dias) - R$ 152,40 (R$ 25,40/mês - economia de R$ 4,50/mês)
UPDATE "public"."license_plans"
SET 
  "name" = '6_months',
  "displayName" = 'Semestral',
  "durationDays" = 180,
  "price" = 152.40,
  "features" = ARRAY[
    'Acesso completo por 6 meses',
    'Backup automático no Google Drive',
    'Suporte prioritário',
    'Todas as funcionalidades',
    'Economia de R$ 4,50 por mês'
  ]
WHERE "name" = '24_months';

-- 4. Anual (365 dias) - R$ 286,80 (R$ 23,90/mês - economia de R$ 6,00/mês)
UPDATE "public"."license_plans"
SET 
  "name" = '12_months',
  "displayName" = 'Anual',
  "durationDays" = 365,
  "price" = 286.80,
  "features" = ARRAY[
    'Acesso completo por 12 meses',
    'Backup automático no Google Drive',
    'Suporte VIP',
    'Todas as funcionalidades',
    'Economia de R$ 6,00 por mês',
    '🏆 Melhor Preço'
  ]
WHERE "name" = '36_months';

-- Deletar plano de 36 meses se existir (não será mais usado)
DELETE FROM "public"."license_plans" WHERE "name" = '36_months';
