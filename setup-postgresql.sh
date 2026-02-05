#!/bin/bash

echo "🚀 Setup PostgreSQL e Banco de Dados"
echo "===================================="
echo ""

ssh root@72.60.195.200 << 'EOF'
set -e

echo "📁 Verificando PostgreSQL..."
echo ""

# Verificar se PostgreSQL está instalado
if ! command -v psql &> /dev/null; then
    echo "📦 Instalando PostgreSQL..."
    apt-get update
    apt-get install -y postgresql postgresql-contrib
    echo "✅ PostgreSQL instalado"
else
    echo "✅ PostgreSQL já está instalado"
fi

echo ""
echo "🔄 Iniciando serviço PostgreSQL..."
systemctl start postgresql
systemctl enable postgresql
sleep 2

echo "✅ PostgreSQL iniciado"

echo ""
echo "🗑️  Deletando banco de dados antigo (se existir)..."
sudo -u postgres psql -c "DROP DATABASE IF EXISTS postgres;" 2>/dev/null || true
echo "✅ Banco antigo deletado"

echo ""
echo "🆕 Criando novo banco de dados..."
sudo -u postgres psql -c "CREATE DATABASE postgres WITH ENCODING 'UTF8';"
echo "✅ Banco de dados 'postgres' criado"

echo ""
echo "🔐 Configurando usuário postgres..."
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD '00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7';"
echo "✅ Senha do usuário postgres configurada"

echo ""
echo "✅ PostgreSQL configurado com sucesso!"
echo ""
echo "📊 Informações do banco:"
echo "   Host: 10.0.1.7"
echo "   Port: 5432"
echo "   Database: postgres"
echo "   User: postgres"
echo "   Password: ••••••••••••••••••••••••••••••••••••••••••••••••••"

EOF

echo ""
echo "✅ Setup PostgreSQL concluído!"
