#!/bin/bash

echo "=== CONFIGURANDO PROXY REVERSO PERMANENTE ==="

ssh -i ~/.ssh/id_rsa root@72.60.195.200 << 'EOFSCRIPT'

echo "1. Criando diretório para configuração Nginx..."
mkdir -p /etc/nginx/conf.d

echo ""
echo "2. Criando arquivo de configuração Nginx..."
cat > /etc/nginx/conf.d/financaskvm.conf << 'EOFNGINX'
# Proxy reverso para Next.js
upstream nextjs_backend {
    server 127.0.0.1:3000;
}

# Servidor HTTP na porta 80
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

# Servidor HTTP na porta 8000
server {
    listen 8000;
    listen [::]:8000;
    
    server_name _;
    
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
    }
}
EOFNGINX

echo ""
echo "3. Testando configuração Nginx..."
nginx -t

echo ""
echo "4. Iniciando Nginx..."
systemctl start nginx
systemctl enable nginx

echo ""
echo "5. Verificando status..."
systemctl status nginx

echo ""
echo "6. Verificando portas..."
netstat -tlnp | grep -E ':(80|8000|3000)'

echo ""
echo "✅ Proxy reverso Nginx configurado!"
echo "Acesse: http://72.60.195.200/"
echo "Ou: http://72.60.195.200:8000/"

EOFSCRIPT

echo ""
echo "✅ Script concluído!"
