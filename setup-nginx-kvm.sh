#!/bin/bash

echo "=== CONFIGURANDO NGINX COMO PROXY REVERSO ==="

# Conectar ao servidor KVM
ssh -i ~/.ssh/id_rsa root@72.60.195.200 << 'EOFSCRIPT'

echo "1. Instalando Nginx..."
apt-get update
apt-get install -y nginx

echo ""
echo "2. Criando configuração do Nginx..."
cat > /etc/nginx/sites-available/financaskvm << 'EOFNGINX'
# Proxy reverso para Next.js rodando na porta 3000
upstream nextjs_backend {
    server 127.0.0.1:3000;
}

# Redirecionar HTTP para HTTPS (opcional, comentado por enquanto)
# server {
#     listen 80;
#     server_name _;
#     return 301 https://$host$request_uri;
# }

# Servidor HTTP
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    
    server_name _;
    
    # Logs
    access_log /var/log/nginx/financaskvm_access.log;
    error_log /var/log/nginx/financaskvm_error.log;
    
    # Proxy para Next.js
    location / {
        proxy_pass http://nextjs_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    # WebSocket support
    location /_next/webpack-hmr {
        proxy_pass http://nextjs_backend/_next/webpack-hmr;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
EOFNGINX

echo ""
echo "3. Habilitando site..."
ln -sf /etc/nginx/sites-available/financaskvm /etc/nginx/sites-enabled/financaskvm
rm -f /etc/nginx/sites-enabled/default

echo ""
echo "4. Testando configuração Nginx..."
nginx -t

echo ""
echo "5. Iniciando Nginx..."
systemctl start nginx
systemctl enable nginx

echo ""
echo "6. Verificando status..."
systemctl status nginx

echo ""
echo "7. Verificando portas..."
netstat -tlnp | grep -E ':(80|3000|8080)'

echo ""
echo "✅ Nginx configurado com sucesso!"
echo "Acesse: http://72.60.195.200/"
echo "Ou: http://financaskvm.72.60.195.200.sslip.io/"

EOFSCRIPT

echo ""
echo "✅ Script de configuração enviado!"
