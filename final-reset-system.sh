#!/bin/bash

echo "🚀 RESET FINAL - Sistema Completo"
echo "=================================="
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
echo "🗑️  Limpando banco de dados..."
sudo -u postgres psql -d postgres << 'SQL'
DROP SCHEMA IF EXISTS auth CASCADE;
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;
CREATE SCHEMA auth;
DROP TABLE IF EXISTS "_prisma_migrations";
SELECT 'Banco limpo!' as status;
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
echo "✅ SISTEMA PRONTO!"
echo "════════════════════════════════════════════════════════"
echo ""
echo "🌐 Acesse: http://financaskvm.72.60.195.200.sslip.io/"
echo ""
echo "📝 CREDENCIAIS:"
echo "   Email: chorstconsult@gmail.com"
echo "   Senha: Chorst@2025"
echo "   Role: admin"
echo ""
echo "📊 FUNCIONALIDADES CARREGADAS:"
echo "   ✅ Menu de Administração (5 itens)"
echo "   ✅ 4 Planos de Licença"
echo "   ✅ 3 Usuários (2 admins + 1 teste)"
echo "   ✅ 2 Licenças ativas"
echo "   ✅ 9 Categorias de transações"
echo "   ✅ 2 Contas bancárias"
echo "   ✅ 2 Cartões de crédito"
echo "   ✅ 4 Transações de exemplo"
echo "   ✅ 3 Previsões financeiras"
echo "   ✅ 3 Metas financeiras"
echo "   ✅ 3 Investimentos"
echo "   ✅ 2 Veículos"
echo "   ✅ 3 Despesas de veículos"
echo "   ✅ 2 Manutenções agendadas"
echo "   ✅ 2 Reformas"
echo "   ✅ 2 Viagens"
echo "   ✅ 2 Fornecedores"
echo "   ✅ 3 Materiais"
echo ""

EOF

echo ""
echo "✅ Reset finalizado!"
