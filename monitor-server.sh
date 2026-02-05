#!/bin/bash

echo "=== MONITORAMENTO DO SERVIDOR ==="
echo "Verificando status a cada 5 minutos..."
echo ""

while true; do
    TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')
    
    # Tentar conectar
    if ssh -o ConnectTimeout=3 -i ~/.ssh/id_rsa root@72.60.195.200 "pm2 status" > /dev/null 2>&1; then
        echo "[$TIMESTAMP] ✅ Servidor OK"
    else
        echo "[$TIMESTAMP] ❌ Servidor INACESSÍVEL - Tentando recuperar..."
        
        # Tentar reiniciar via SSH
        ssh -i ~/.ssh/id_rsa root@72.60.195.200 << 'EOF' 2>/dev/null
pm2 restart financaskvm
pm2 status
EOF
    fi
    
    sleep 300  # 5 minutos
done
