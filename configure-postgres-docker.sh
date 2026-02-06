#!/bin/bash

# ============================================
# CONFIGURAR POSTGRESQL PARA DOCKER
# ============================================

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🔧 CONFIGURAR POSTGRESQL PARA ACEITAR CONEXÕES DOCKER"
echo "═══════════════════════════════════════════════════════"
echo ""

SERVER="root@72.60.195.200"

ssh "$SERVER" << 'REMOTE_SCRIPT'
#!/bin/bash

set -e

echo "📋 Step 1: Encontrar versão do PostgreSQL..."
PG_VERSION=$(ls /etc/postgresql/ | head -1)
echo "Versão encontrada: $PG_VERSION"
echo ""

echo "📋 Step 2: Backup das configurações atuais..."
sudo cp /etc/postgresql/$PG_VERSION/main/postgresql.conf /etc/postgresql/$PG_VERSION/main/postgresql.conf.backup-$(date +%Y%m%d-%H%M%S)
sudo cp /etc/postgresql/$PG_VERSION/main/pg_hba.conf /etc/postgresql/$PG_VERSION/main/pg_hba.conf.backup-$(date +%Y%m%d-%H%M%S)
echo "✅ Backup criado"
echo ""

echo "📋 Step 3: Configurar PostgreSQL para escutar em todas as interfaces..."
sudo sed -i "s/#listen_addresses = 'localhost'/listen_addresses = '*'/g" /etc/postgresql/$PG_VERSION/main/postgresql.conf
sudo sed -i "s/listen_addresses = 'localhost'/listen_addresses = '*'/g" /etc/postgresql/$PG_VERSION/main/postgresql.conf
echo "✅ Listen addresses configurado"
echo ""

echo "📋 Step 4: Adicionar regra para aceitar conexões locais..."
echo "host    all             all             172.17.0.0/16           md5" | sudo tee -a /etc/postgresql/$PG_VERSION/main/pg_hba.conf
echo "host    all             all             127.0.0.1/32            md5" | sudo tee -a /etc/postgresql/$PG_VERSION/main/pg_hba.conf
echo "✅ Regras adicionadas"
echo ""

echo "📋 Step 5: Reiniciar PostgreSQL..."
sudo systemctl restart postgresql
sleep 3
echo "✅ PostgreSQL reiniciado"
echo ""

echo "📋 Step 6: Verificar status..."
sudo systemctl status postgresql --no-pager | head -10
echo ""

echo "📋 Step 7: Verificar portas..."
sudo netstat -tlnp | grep 5432 || ss -tlnp | grep 5432
echo ""

REMOTE_SCRIPT

echo ""
echo "═══════════════════════════════════════════════════════"
echo "✅ POSTGRESQL CONFIGURADO!"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "📝 Próximos passos:"
echo "   1. Vá para o Coolify"
echo "   2. Vá em 'Variáveis de ambiente'"
echo "   3. Mude DATABASE_URL para usar 'host.docker.internal'"
echo "   4. Salve e faça redeploy"
echo ""
