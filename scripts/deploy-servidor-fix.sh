#!/bin/bash

# Script de deploy para servidor Integrator (porta 3005)
# Corrige problema de autenticação PostgreSQL vs D1

set -e

echo "=========================================="
echo "Deploy Financas Zen - Servidor Integrator"
echo "Correção: Autenticação PostgreSQL"
echo "=========================================="

# Configurações do servidor
SERVER_IP="209.50.241.25"
SERVER_USER="root"
SERVER_PATH="/var/www/financaszen"
APP_PORT="3005"

echo ""
echo "1. Limpando build anterior..."
rm -rf .next
rm -rf out

echo ""
echo "2. Instalando dependências..."
npm install

echo ""
echo "3. Gerando Prisma Client..."
npx prisma generate

echo ""
echo "4. Fazendo build de produção..."
NODE_ENV=production npm run build

echo ""
echo "5. Verificando build..."
if [ ! -d ".next/standalone" ]; then
    echo "❌ Erro: Build standalone não foi criado!"
    exit 1
fi

echo ""
echo "6. Criando pacote para deploy..."
tar -czf deploy-package.tar.gz \
    .next/standalone \
    .next/static \
    public \
    package.json \
    package-lock.json \
    prisma \
    .env.production

echo ""
echo "7. Enviando para servidor..."
scp -P 22 deploy-package.tar.gz ${SERVER_USER}@${SERVER_IP}:/tmp/

echo ""
echo "8. Descompactando e configurando no servidor..."
ssh -p 22 ${SERVER_USER}@${SERVER_IP} << 'ENDSSH'
set -e

cd /var/www/financaszen

# Backup do .env.production atual
if [ -f .env.production ]; then
    cp .env.production .env.production.backup
fi

# Extrair novo build
tar -xzf /tmp/deploy-package.tar.gz

# Mover arquivos do standalone para raiz
cp -r .next/standalone/* .
cp -r .next/standalone/.next .

# Criar .env.production correto
cat > .env.production << 'EOF'
DATABASE_URL="postgresql://Chorst:Double@@2026@127.0.0.1:5432/financaszen"
NEXTAUTH_URL=https://financaszen.com.br
NEXTAUTH_SECRET=financaskvm-secret-key-2026-production
NODE_ENV=production
OPENAI_API_KEY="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"
EOF

# Ajustar permissões
chown -R root:root /var/www/financaszen
chmod -R 755 /var/www/financaszen

# Limpar arquivo temporário
rm /tmp/deploy-package.tar.gz

echo ""
echo "✅ Arquivos atualizados com sucesso!"

ENDSSH

echo ""
echo "9. Reiniciando aplicação com PM2..."
ssh -p 22 ${SERVER_USER}@${SERVER_IP} << 'ENDSSH'
cd /var/www/financaszen

# Parar processo atual
pm2 stop financaszen || true
pm2 delete financaszen || true

# Iniciar novo processo
pm2 start npm --name "financaszen" -- start
pm2 save

echo ""
echo "✅ Aplicação reiniciada!"
echo ""
echo "Status do PM2:"
pm2 status

echo ""
echo "Últimas linhas do log:"
pm2 logs financaszen --lines 20 --nostream

ENDSSH

echo ""
echo "10. Limpando arquivos locais..."
rm deploy-package.tar.gz

echo ""
echo "=========================================="
echo "✅ Deploy concluído com sucesso!"
echo "=========================================="
echo ""
echo "Aplicação disponível em:"
echo "  - https://financaszen.com.br"
echo "  - https://financas.chorstconsult.com.br"
echo ""
echo "Usuário de teste:"
echo "  Email: chorstconsult@gmail.com"
echo "  Senha: Chorst@2025"
echo ""
echo "Para ver logs em tempo real:"
echo "  ssh -p 22 root@${SERVER_IP}"
echo "  pm2 logs financaszen"
echo ""
