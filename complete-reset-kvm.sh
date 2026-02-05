#!/bin/bash

echo "🚀 RESET COMPLETO DO SISTEMA KVM"
echo "================================="
echo ""

ssh root@72.60.195.200 << 'EOF'
set -e

cd /var/www/financaskvm

echo "📝 Criando .env local para KVM..."
cat > .env << 'ENV'
# Database - PostgreSQL local
DATABASE_URL="postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres"

# NextAuth Configuration - KVM
NEXTAUTH_SECRET="K8n2mP9qR5tW8yE3uI7oA1sD6fG9hJ2kL5nQ8rT1vY4z"
NEXTAUTH_URL=http://financaskvm.72.60.195.200.sslip.io

# Google OAuth
GOOGLE_CLIENT_ID="207042846897-fjn2at00nh2kduv7d4dm83elmevu9qor.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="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"

# Google Maps API Key
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E"

# Google API Key (for Google Drive)
NEXT_PUBLIC_GOOGLE_API_KEY="AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E"

# Resend API Key (para envio de emails)
RESEND_API_KEY=re_8ugSc1yA_AYHdu6M8RbmVH7Lwo4eBCzRR

# Mercado Pago Configuration
MERCADOPAGO_ACCESS_TOKEN=TEST-295373260675697-121217-6e2dd435f6708fc53d0de81b5627652a-606002420
MERCADOPAGO_PUBLIC_KEY=TEST-ea423066-0567-48a7-800c-f1a39833ce5e
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=TEST-ea423066-0567-48a7-800c-f1a39833ce5e
MERCADOPAGO_WEBHOOK_SECRET=7f849639b88ad93f64d497913132b4dd58112fbc1d942821c701be74a25b8774
ENV

echo "✅ .env criado"

echo ""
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
echo "✅ Reset completo finalizado!"
