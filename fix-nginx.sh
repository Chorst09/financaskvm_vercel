#!/bin/bash

echo "=== CORRIGINDO NGINX ==="
echo ""

ssh -i ~/.ssh/id_ed25519_kvm -o StrictHostKeyChecking=accept-new root@72.60.195.200 << 'EOFSCRIPT'

echo "1. Removendo configuração antiga..."
rm -f /etc/nginx/sites-enabled/financaskvm
rm -f /etc/nginx/sites-available/financaskvm

echo ""
echo "2. Criando nova configuração..."
cat > /etc/nginx/conf.d/financaskvm.conf << 'EOFNGINX'
upstream nextjs_app {
    server 127.0.0.1:3000;
}

server {
    listen 80 default_server;
    listen [::]:80 default_server;
    
    server_name _;
    
    access_log /var/log/nginx/financaskvm_access.log;
    error_log /var/log/nginx/financaskvm_error.log;
    
    location / {
        proxy_pass http://nextjs_app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    location /_next/webpack-hmr {
        proxy_pass http://nextjs_app/_next/webpack-hmr;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}

server {
    listen 8000;
    listen [::]:8000;
    
    server_name _;
    
    location / {
        proxy_pass http://nextjs_app;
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
echo "3. Testando configuração..."
nginx -t

echo ""
echo "4. Recarregando Nginx..."
systemctl reload nginx

echo ""
echo "5. Verificando status..."
systemctl status nginx | head -10

echo ""
echo "6. Testando acesso..."
curl -s http://localhost/ | head -3

echo ""
echo "✅ Nginx corrigido!"

EOFSCRIPT
