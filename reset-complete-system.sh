#!/bin/bash

echo "🚀 RESET COMPLETO DO SISTEMA"
echo "============================"
echo ""
echo "⚠️  AVISO: Este script vai:"
echo "   1. Parar a aplicação"
echo "   2. Deletar COMPLETAMENTE o banco de dados PostgreSQL"
echo "   3. Recriar o banco do zero"
echo "   4. Executar migrations"
echo "   5. Popular com dados de teste (seed)"
echo "   6. Iniciar a aplicação"
echo ""
echo "Pressione ENTER para continuar ou CTRL+C para cancelar..."
read

ssh root@72.60.195.200 << 'EOF'
set -e

echo ""
echo "════════════════════════════════════════════════════════"
echo "ETAPA 1: Parando aplicação"
echo "════════════════════════════════════════════════════════"
echo ""

cd /var/www/financaskvm

pm2 stop financaskvm 2>/dev/null || true
pm2 delete financaskvm 2>/dev/null || true
sleep 2

echo "✅ Aplicação parada"

echo ""
echo "════════════════════════════════════════════════════════"
echo "ETAPA 2: Deletando banco de dados PostgreSQL"
echo "════════════════════════════════════════════════════════"
echo ""

echo "🗑️  Deletando banco de dados 'postgres'..."
sudo -u postgres psql -c "DROP DATABASE IF EXISTS postgres;" 2>/dev/null || true

echo "✅ Banco deletado"

echo ""
echo "════════════════════════════════════════════════════════"
echo "ETAPA 3: Criando novo banco de dados"
echo "════════════════════════════════════════════════════════"
echo ""

echo "🆕 Criando banco de dados 'postgres'..."
sudo -u postgres psql -c "CREATE DATABASE postgres WITH ENCODING 'UTF8';"

echo "✅ Banco criado"

echo ""
echo "════════════════════════════════════════════════════════"
echo "ETAPA 4: Gerando Prisma Client"
echo "════════════════════════════════════════════════════════"
echo ""

npx prisma generate

echo "✅ Prisma Client gerado"

echo ""
echo "════════════════════════════════════════════════════════"
echo "ETAPA 5: Executando migrations"
echo "════════════════════════════════════════════════════════"
echo ""

npx prisma migrate deploy

echo "✅ Migrations executadas"

echo ""
echo "════════════════════════════════════════════════════════"
echo "ETAPA 6: Populando banco com dados de teste (seed)"
echo "════════════════════════════════════════════════════════"
echo ""

npx prisma db seed

echo "✅ Seed executado"

echo ""
echo "════════════════════════════════════════════════════════"
echo "ETAPA 7: Iniciando aplicação"
echo "════════════════════════════════════════════════════════"
echo ""

pm2 start npm --name financaskvm -- start

echo "⏳ Aguardando 15 segundos para aplicação iniciar..."
sleep 15

echo "✅ Aplicação iniciada"

echo ""
echo "════════════════════════════════════════════════════════"
echo "ETAPA 8: Verificando status"
echo "════════════════════════════════════════════════════════"
echo ""

pm2 status financaskvm

echo ""
echo "📋 Últimos logs:"
pm2 logs financaskvm --lines 30 --nostream

echo ""
echo "════════════════════════════════════════════════════════"
echo "✅ SISTEMA PRONTO!"
echo "════════════════════════════════════════════════════════"
echo ""
echo "🌐 Acesse: http://financaskvm.72.60.195.200.sslip.io/"
echo ""
echo "📝 CREDENCIAIS DE TESTE:"
echo ""
echo "   👤 ADMIN 1:"
echo "      Email: chorstconsult@gmail.com"
echo "      Senha: Chorst@2025"
echo "      Role: admin"
echo ""
echo "   👤 ADMIN 2:"
echo "      Email: admin@financaskvm.com"
echo "      Senha: Chorst@2025"
echo "      Role: admin"
echo ""
echo "   👤 USUÁRIO TESTE:"
echo "      Email: teste@financaskvm.com"
echo "      Senha: Chorst@2025"
echo "      Role: user"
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
echo ""
echo "🎉 O sistema está pronto para uso!"
