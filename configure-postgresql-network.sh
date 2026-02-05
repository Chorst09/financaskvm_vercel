#!/bin/bash

echo "🔧 Configurando PostgreSQL para aceitar conexões remotas"
echo "========================================================"
echo ""

ssh root@72.60.195.200 << 'EOF'
set -e

echo "📝 Editando postgresql.conf..."
# Comentar a linha listen_addresses e adicionar nova configuração
sed -i "s/#listen_addresses = 'localhost'/listen_addresses = '*'/g" /etc/postgresql/16/main/postgresql.conf

echo "✅ postgresql.conf atualizado"

echo ""
echo "📝 Editando pg_hba.conf..."
# Adicionar linha para aceitar conexões de qualquer IP
echo "host    all             all             0.0.0.0/0               scram-sha-256" >> /etc/postgresql/16/main/pg_hba.conf
echo "host    all             all             ::/0                    scram-sha-256" >> /etc/postgresql/16/main/pg_hba.conf

echo "✅ pg_hba.conf atualizado"

echo ""
echo "🔄 Reiniciando PostgreSQL..."
systemctl restart postgresql
sleep 3

echo "✅ PostgreSQL reiniciado"

echo ""
echo "🔍 Verificando se está escutando em todas as interfaces..."
netstat -tlnp | grep postgres || ss -tlnp | grep postgres

echo ""
echo "✅ Configuração concluída!"

EOF

echo ""
echo "✅ PostgreSQL configurado para aceitar conexões remotas!"
