#!/bin/bash

# Script para executar a restauracao de despesas de veiculos no KVM
# Este script deve ser executado no servidor KVM

echo "🚗 Restaurando despesas de veículos..."
echo ""

# Opcao 1: Se psql estiver disponivel diretamente
if command -v psql &> /dev/null; then
    echo "Executando via psql..."
    psql "postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres" -f SCRIPTS/restore-vehicle-expenses.sql
else
    # Opcao 2: Usando docker exec
    echo "Executando via docker exec..."
    
    # Encontre o container do PostgreSQL
    CONTAINER_ID=$(docker ps -qf "name=postgres")
    
    if [ -z "$CONTAINER_ID" ]; then
        echo "❌ Container PostgreSQL não encontrado!"
        exit 1
    fi
    
    echo "Usando container: $CONTAINER_ID"
    
    # Copie o arquivo SQL para dentro do container e execute
    docker cp SCRIPTS/restore-vehicle-expenses.sql "$CONTAINER_ID:/tmp/restore-vehicle-expenses.sql"
    
    docker exec -it "$CONTAINER_ID" psql -U postgres -d postgres -f /tmp/restore-vehicle-expenses.sql
    
    # Limpe o arquivo temporario
    docker exec "$CONTAINER_ID" rm -f /tmp/restore-vehicle-expenses.sql
fi

echo ""
echo "✅ Restauração concluída!"
echo ""
echo "Para verificar, execute:"
echo "  psql \"postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres\" -c \"SELECT COUNT(*) as total FROM \\\"VehicleExpense\\\";\""
