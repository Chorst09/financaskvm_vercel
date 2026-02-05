#!/bin/bash

echo "🚀 FORCE RESET - Limpeza Completa do Banco"
echo "=========================================="
echo ""

ssh root@72.60.195.200 << 'EOF'
set -e

cd /var/www/financaskvm

echo "🛑 Parando aplicação..."
pm2 stop financaskvm 2>/dev/null || true
pm2 delete financaskvm 2>/dev/null || true
sleep 2
echo "✅ Aplicação parada"

echo ""
echo "🗑️  Deletando todas as tabelas do banco..."
sudo -u postgres psql -d postgres << 'SQL'
-- Desabilitar constraints
ALTER TABLE IF EXISTS public.accounts DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.sessions DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.verificationtokens DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.users DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.shared_accesses DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.license_plans DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.licenses DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.bank_accounts DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.credit_cards DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.categories DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.transactions DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.financial_goals DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.investments DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.vehicles DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.renovations DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.travels DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.forecast_items DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.vehicle_expenses DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.scheduled_maintenances DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.suppliers DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.materials DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.simulated_routes DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.renovation_expenses DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.families DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.family_invitations DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.family_members DISABLE TRIGGER ALL;
ALTER TABLE IF EXISTS public.app_settings DISABLE TRIGGER ALL;

-- Deletar todas as tabelas
DROP TABLE IF EXISTS public.accounts CASCADE;
DROP TABLE IF EXISTS public.sessions CASCADE;
DROP TABLE IF EXISTS public.verificationtokens CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.shared_accesses CASCADE;
DROP TABLE IF EXISTS public.license_plans CASCADE;
DROP TABLE IF EXISTS public.licenses CASCADE;
DROP TABLE IF EXISTS public.bank_accounts CASCADE;
DROP TABLE IF EXISTS public.credit_cards CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;
DROP TABLE IF EXISTS public.transactions CASCADE;
DROP TABLE IF EXISTS public.financial_goals CASCADE;
DROP TABLE IF EXISTS public.investments CASCADE;
DROP TABLE IF EXISTS public.vehicles CASCADE;
DROP TABLE IF EXISTS public.renovations CASCADE;
DROP TABLE IF EXISTS public.travels CASCADE;
DROP TABLE IF EXISTS public.forecast_items CASCADE;
DROP TABLE IF EXISTS public.vehicle_expenses CASCADE;
DROP TABLE IF EXISTS public.scheduled_maintenances CASCADE;
DROP TABLE IF EXISTS public.suppliers CASCADE;
DROP TABLE IF EXISTS public.materials CASCADE;
DROP TABLE IF EXISTS public.simulated_routes CASCADE;
DROP TABLE IF EXISTS public.renovation_expenses CASCADE;
DROP TABLE IF EXISTS public.families CASCADE;
DROP TABLE IF EXISTS public.family_invitations CASCADE;
DROP TABLE IF EXISTS public.family_members CASCADE;
DROP TABLE IF EXISTS public.app_settings CASCADE;

-- Deletar schema auth se existir
DROP SCHEMA IF EXISTS auth CASCADE;

-- Criar schema auth novamente
CREATE SCHEMA auth;

-- Deletar migrations
DROP TABLE IF EXISTS "_prisma_migrations";

SELECT 'Banco limpo com sucesso!' as status;
SQL

echo "✅ Banco limpo"

echo ""
echo "🔄 Gerando Prisma Client..."
npx prisma generate
echo "✅ Prisma Client gerado"

echo ""
echo "📊 Executando migrations..."
npx prisma migrate deploy
echo "✅ Migrations executadas"

echo ""
echo "🌱 Populando banco com dados de teste..."
npx prisma db seed
echo "✅ Seed executado"

echo ""
echo "🚀 Iniciando aplicação..."
pm2 start npm --name financaskvm -- start
sleep 15
echo "✅ Aplicação iniciada"

echo ""
echo "📋 Status:"
pm2 status financaskvm

echo ""
echo "════════════════════════════════════════════════════════"
echo "✅ RESET COMPLETO FINALIZADO!"
echo "════════════════════════════════════════════════════════"
echo ""
echo "🌐 Acesse: http://financaskvm.72.60.195.200.sslip.io/"
echo ""
echo "📝 CREDENCIAIS:"
echo "   Email: chorstconsult@gmail.com"
echo "   Senha: Chorst@2025"
echo "   Role: admin"
echo ""

EOF

echo ""
echo "✅ Reset concluído!"
