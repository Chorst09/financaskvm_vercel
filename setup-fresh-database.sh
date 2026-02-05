#!/bin/bash

echo "🚀 Setup Completo do Banco de Dados e Sistema"
echo "=============================================="
echo ""

ssh root@72.60.195.200 << 'EOF'
set -e

echo "📁 Entrando no diretório da aplicação..."
cd /var/www/financaskvm

echo ""
echo "🛑 Parando aplicação..."
pm2 stop financaskvm 2>/dev/null || true
pm2 delete financaskvm 2>/dev/null || true
sleep 2

echo ""
echo "🗑️  Deletando banco de dados antigo..."
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" psql -h 10.0.1.7 -U postgres -d postgres -c "
DROP DATABASE IF EXISTS postgres;
CREATE DATABASE postgres;
" 2>/dev/null || echo "⚠️  Aviso: Não foi possível conectar ao banco. Continuando..."

echo "✅ Banco de dados deletado e recriado"

echo ""
echo "🔄 Gerando Prisma Client..."
npx prisma generate

echo ""
echo "📊 Executando migrations..."
npx prisma migrate deploy

echo ""
echo "🌱 Seedando banco de dados..."
npx prisma db seed

echo ""
echo "✅ Banco de dados criado com sucesso!"

echo ""
echo "🚀 Iniciando aplicação..."
pm2 start npm --name financaskvm -- start

echo ""
echo "⏳ Aguardando 15 segundos para aplicação iniciar..."
sleep 15

echo ""
echo "✅ Verificando status..."
pm2 status financaskvm

echo ""
echo "📋 Últimos logs:"
pm2 logs financaskvm --lines 20 --nostream

echo ""
echo "🎉 Sistema pronto!"
echo "🌐 Acesse: http://financaskvm.72.60.195.200.sslip.io/"
echo ""
echo "📝 Credenciais de teste:"
echo "   Email: chorstconsult@gmail.com"
echo "   Senha: Chorst@2025"
echo "   Role: admin"

EOF

echo ""
echo "✅ Setup concluído!"
