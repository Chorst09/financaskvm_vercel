#!/bin/bash

echo "🚀 Iniciando deploy automático..."

# Fazer push para o GitHub
echo "📤 Fazendo push para GitHub..."
git push kvm main

if [ $? -eq 0 ]; then
    echo "✅ Push realizado com sucesso!"
    
    # Deploy no servidor
    echo "🔄 Fazendo deploy no servidor KVM..."
    ssh root@72.60.195.200 << 'EOF'
        cd /var/www/financaskvm
        echo "📥 Fazendo pull do repositório..."
        git pull origin main
        
        echo "📦 Instalando dependências..."
        npm install
        
        echo "🔧 Gerando Prisma Client..."
        npx prisma generate
        
        echo "🏗️  Fazendo build..."
        npm run build
        
        echo "🔄 Reiniciando aplicação..."
        pm2 restart financaskvm
        
        echo "✅ Deploy concluído!"
        pm2 status financaskvm
EOF
    
    if [ $? -eq 0 ]; then
        echo "🎉 Deploy realizado com sucesso!"
        echo "🌐 Aplicação disponível em: http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io"
    else
        echo "❌ Erro no deploy do servidor"
    fi
else
    echo "❌ Erro no push para GitHub"
fi