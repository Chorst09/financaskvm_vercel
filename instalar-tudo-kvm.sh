#!/bin/bash

################################################################################
# Script: Instalação Completa KVM + HestiaCP
# Descrição: Instala PostgreSQL, Node.js, PM2 e deploy da aplicação
# Data: 11 de Fevereiro de 2026
################################################################################

set -e

echo "🚀 INSTALAÇÃO COMPLETA - KVM + HestiaCP"
echo "========================================"
echo ""

# 1. Instalar PostgreSQL
echo "📦 Instalando PostgreSQL..."
apt-get update -qq
apt-get install -y postgresql postgresql-contrib
systemctl start postgresql
systemctl enable postgresql
echo "✅ PostgreSQL instalado"
echo ""

# 2. Configurar senha do PostgreSQL
echo "🔐 Configurando senha do PostgreSQL..."
sudo -u postgres psql -c "ALTER USER postgres PASSWORD '00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7';"
echo "✅ Senha configurada"
echo ""

# 3. Instalar Node.js
echo "📦 Instalando Node.js..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs
echo "✅ Node.js instalado: $(node --version)"
echo ""

# 4. Instalar PM2
echo "📦 Instalando PM2..."
npm install -g pm2
echo "✅ PM2 instalado"
echo ""

# 5. Clonar aplicação
echo "📥 Clonando aplicação do GitHub..."
cd /root
rm -rf financaskvm
git clone https://github.com/Chorst09/financaskvm.git
cd financaskvm
echo "✅ Aplicação clonada"
echo ""

# 6. Instalar dependências
echo "📦 Instalando dependências..."
npm install
echo "✅ Dependências instaladas"
echo ""

# 7. Criar .env.production
echo "⚙️  Criando .env.production..."
cat > .env.production << 'EOF'
DATABASE_URL="postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres"
NEXTAUTH_URL=https://72.60.195.200
NEXTAUTH_SECRET=financaskvm-secret-key-2026-production
EOF
echo "✅ .env.production criado"
echo ""

# 8. Rodar migrations
echo "🗄️  Criando tabelas no banco..."
npx prisma generate
npx prisma db push --accept-data-loss
echo "✅ Tabelas criadas"
echo ""

# 9. Build da aplicação
echo "🔨 Fazendo build da aplicação..."
npm run build
echo "✅ Build concluído"
echo ""

# 10. Iniciar com PM2
echo "🚀 Iniciando aplicação com PM2..."
pm2 delete financaskvm 2>/dev/null || true
pm2 start npm --name financaskvm -- start
pm2 save
pm2 startup systemd -u root --hp /root
echo "✅ Aplicação iniciada"
echo ""

# 11. Verificar status
echo "📊 Verificando status..."
echo ""
pm2 list
echo ""
systemctl status postgresql --no-pager | head -5
echo ""

# 12. Testar acesso
echo "🧪 Testando acesso..."
sleep 3
curl -k -I https://72.60.195.200 2>/dev/null | head -5
echo ""

echo "========================================"
echo "✅ INSTALAÇÃO CONCLUÍDA!"
echo "========================================"
echo ""
echo "🌐 Acesse: https://72.60.195.200"
echo "🖥️  HestiaCP: https://72.60.195.200:8083"
echo ""
echo "📊 Comandos úteis:"
echo "  • Ver logs: pm2 logs financaskvm"
echo "  • Status: pm2 list"
echo "  • Reiniciar: pm2 restart financaskvm"
echo ""
echo "📝 Próximo passo:"
echo "  • Acesse a aplicação"
echo "  • Faça login ou crie conta"
echo "  • Restaure o backup JSON pela interface"
echo ""
