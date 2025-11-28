#!/bin/bash

# Script para configurar o banco de produção
# Execute: bash scripts/setup-production.sh

echo "🚀 Configurando banco de dados de produção..."
echo ""

# Verificar se DATABASE_URL está definida
if [ -z "$DATABASE_URL" ]; then
    echo "❌ Erro: DATABASE_URL não está definida"
    echo ""
    echo "Execute primeiro:"
    echo "export DATABASE_URL=\"sua-url-do-neon\""
    echo ""
    exit 1
fi

echo "✅ DATABASE_URL encontrada"
echo ""

# 1. Criar tabelas
echo "📊 Criando tabelas no banco..."
npx prisma db push --skip-generate

if [ $? -ne 0 ]; then
    echo "❌ Erro ao criar tabelas"
    exit 1
fi

echo "✅ Tabelas criadas com sucesso!"
echo ""

# 2. Gerar Prisma Client
echo "🔧 Gerando Prisma Client..."
npx prisma generate

if [ $? -ne 0 ]; then
    echo "❌ Erro ao gerar Prisma Client"
    exit 1
fi

echo "✅ Prisma Client gerado!"
echo ""

# 3. Criar planos de licença
echo "💳 Criando planos de licença..."
npx tsx scripts/seed-license-plans.ts

if [ $? -ne 0 ]; then
    echo "❌ Erro ao criar planos"
    exit 1
fi

echo "✅ Planos criados!"
echo ""

# 4. Criar usuário admin
echo "👤 Criando usuário administrador..."
npx tsx scripts/create-admin.ts

if [ $? -ne 0 ]; then
    echo "❌ Erro ao criar admin"
    exit 1
fi

echo "✅ Admin criado!"
echo ""

echo "🎉 Configuração concluída com sucesso!"
echo ""
echo "📋 Credenciais do Admin:"
echo "   Email: admin@financaszen.com"
echo "   Senha: admin123"
echo ""
echo "🌐 Acesse seu site e faça login!"
