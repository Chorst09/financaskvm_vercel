#!/bin/bash
# ============================================================
# Monitor de Servidor - Aguarda servidor voltar
# ============================================================

SERVER_IP="209.50.241.25"
SERVER_USER="root"
CHECK_INTERVAL=30  # segundos

echo "======================================"
echo "  MONITOR DE SERVIDOR"
echo "  IP: $SERVER_IP"
echo "======================================"
echo ""
echo "Verificando a cada $CHECK_INTERVAL segundos..."
echo "Pressione Ctrl+C para parar"
echo ""

attempt=1
while true; do
    timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    
    # Testar PING
    if ping -c 1 -W 2 $SERVER_IP > /dev/null 2>&1; then
        ping_status="✅ PING OK"
    else
        ping_status="❌ PING FALHOU"
    fi
    
    # Testar SSH
    if ssh -o ConnectTimeout=5 -o StrictHostKeyChecking=no -o BatchMode=yes $SERVER_USER@$SERVER_IP "echo 'SSH OK'" > /dev/null 2>&1; then
        ssh_status="✅ SSH OK"
        echo ""
        echo "======================================"
        echo "  🎉 SERVIDOR ACESSÍVEL!"
        echo "======================================"
        echo ""
        echo "Conectar ao servidor:"
        echo "  ssh $SERVER_USER@$SERVER_IP"
        echo ""
        echo "Executar deploy:"
        echo "  bash SCRIPTS/deploy-servidor-light.sh"
        echo ""
        exit 0
    else
        ssh_status="❌ SSH INACESSÍVEL"
    fi
    
    # Exibir status
    printf "[%s] Tentativa #%d - %s | %s\n" "$timestamp" "$attempt" "$ping_status" "$ssh_status"
    
    attempt=$((attempt + 1))
    sleep $CHECK_INTERVAL
done
