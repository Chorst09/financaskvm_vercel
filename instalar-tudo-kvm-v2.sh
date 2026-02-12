#!/bin/bash

################################################################################
# Script: Instalação Completa KVM + HestiaCP v2
# Descrição: Instala PostgreSQL, Node.js, PM2 e deploy da aplicação
# Data: 11 de Fevereiro de 2026
# Versão: 2.0 - Com detecção de erros melhorada
################################################################################

set -e  # Parar em caso de erro

echo "🚀 INSTALAÇÃO COMPLETA - KVM + HestiaCP v2"
echo "========================================"
echo ""

# 1. Instalar PostgreSQL
echo "📦 Etapa 1/12: Instalando PostgreSQL..."
apt-get update -qq
apt-get install -y postgresql postgresql-contrib
systemctl start postgresql
systemctl enable postgresql
echo "✅ PostgreSQL instalado"
echo ""

# 2. Configurar senha do PostgreSQL
echo "🔐 Etapa 2/12: Configurando senha do PostgreSQL..."
sudo -u postgres psql -c "ALTER USER postgres PASSWORD '00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7';"
echo "✅ Senha configurada"
echo ""

# 3. Instalar Node.js
echo "📦 Etapa 3/12: Instalando Node.js..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs
NODE_VERSION=$(node --version)
echo "✅ Node.js instalado: $NODE_VERSION"
echo ""

# 4. Instalar PM2
echo "📦 Etapa 4/12: Instalando PM2..."
npm install -g pm2
echo "✅ PM2 instalado"
echo ""

# 5. Clonar aplicação
echo "📥 Etapa 5/12: Clonando aplicação do GitHub..."
cd /root
rm -rf financaskvm

# Verificar se GITHUB_TOKEN está definido
if [ -z "$GITHUB_TOKEN" ]; then
  echo "⚠️  GITHUB_TOKEN não definido"
  echo "📋 Para repositório privado, execute:"
  echo "    export GITHUB_TOKEN=seu_token_aqui"
  echo "    bash instalar-tudo-kvm-v2.sh"
  echo ""
  echo "🔄 Tentando clone sem autenticação..."
  git clone https://github.com/Chorst09/financaskvm.git
else
  echo "🔐 Usando GITHUB_TOKEN para autenticação"
  git clone https://$GITHUB_TOKEN@github.com/Chorst09/financaskvm.git
fi

if [ ! -d "financaskvm" ]; then
  echo "❌ ERRO: Falha ao clonar repositório"
  echo "📋 Verifique:"
  echo "  1. Se o repositório existe"
  echo "  2. Se você tem acesso ao repositório"
  echo "  3. Se o GITHUB_TOKEN está correto (para repos privados)"
  exit 1
fi

cd financaskvm
echo "✅ Aplicação clonada"
echo ""

# 6. Instalar dependências
echo "📦 Etapa 6/12: Instalando dependências..."
echo "⏳ Isso pode demorar alguns minutos..."
npm install
if [ $? -ne 0 ]; then
  echo "❌ ERRO: Falha ao instalar dependências"
  exit 1
fi
echo "✅ Dependências instaladas"
echo ""

# 7. Criar .env.production
echo "⚙️  Etapa 7/12: Criando .env.production..."
cat > .env.production << 'EOF'
DATABASE_URL="postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres"
NEXTAUTH_URL=https://72.60.195.200
NEXTAUTH_SECRET=financaskvm-secret-key-2026-production
NODE_ENV=production
EOF
echo "✅ .env.production criado"
echo ""

# 8. Rodar migrations
echo "🗄️  Etapa 8/12: Criando tabelas no banco..."
npx prisma generate
if [ $? -ne 0 ]; then
  echo "❌ ERRO: Falha ao gerar Prisma Client"
  exit 1
fi
npx prisma db push --accept-data-loss
if [ $? -ne 0 ]; then
  echo "❌ ERRO: Falha ao criar tabelas"
  exit 1
fi
echo "✅ Tabelas criadas"
echo ""

# 9. Build da aplicação
echo "🔨 Etapa 9/12: Fazendo build da aplicação..."
echo "⏳ ATENÇÃO: Esta etapa pode demorar 5-15 minutos dependendo do servidor"
echo "⏳ Aguarde pacientemente..."
npm run build
if [ $? -ne 0 ]; then
  echo "❌ ERRO: Falha no build da aplicação"
  echo "📋 Verifique os logs acima para detalhes"
  exit 1
fi

# Verificar se o build foi criado
if [ ! -d ".next" ]; then
  echo "❌ ERRO: Pasta .next não foi criada"
  exit 1
fi
echo "✅ Build concluído com sucesso"
echo ""

# 10. Parar processos antigos
echo "🛑 Etapa 10/12: Parando processos antigos..."
pm2 delete financaskvm 2>/dev/null || true
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
echo "✅ Processos antigos removidos"
echo ""

# 11. Iniciar com PM2
echo "🚀 Etapa 11/12: Iniciando aplicação com PM2..."
pm2 start npm --name financaskvm -- start
if [ $? -ne 0 ]; then
  echo "❌ ERRO: Falha ao iniciar aplicação"
  exit 1
fi
pm2 save
pm2 startup systemd -u root --hp /root
echo "✅ Aplicação iniciada"
echo ""

# 12. Verificar status
echo "📊 Etapa 12/12: Verificando status..."
sleep 5
pm2 list
echo ""

# Verificar se está rodando
if pm2 list | grep -q "online"; then
  echo "✅ Aplicação está ONLINE"
else
  echo "⚠️  AVISO: Aplicação pode não estar rodando corretamente"
  echo "📋 Verifique os logs: pm2 logs financaskvm"
fi
echo ""

# Testar endpoint
echo "🧪 Testando endpoint..."
sleep 3
if curl -f -s http://localhost:3000/api/health > /dev/null 2>&1; then
  echo "✅ Health check passou!"
else
  echo "⚠️  Health check falhou (pode ser normal se a aplicação ainda está iniciando)"
fi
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
echo "  • Parar: pm2 stop financaskvm"
echo ""
echo "📝 Próximo passo:"
echo "  • Acesse a aplicação"
echo "  • Faça login ou crie conta"
echo "  • Restaure o backup JSON pela interface"
echo ""
