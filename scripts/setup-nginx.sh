#!/bin/bash
# ============================================================
# CONFIGURAÇÃO NGINX - FinancasZen
# Proxy reverso da porta 3005 para o domínio
# ============================================================

DOMAIN="financas.chorstconsult.com.br"
PORT=3005

echo "Configurando Nginx para $DOMAIN -> porta $PORT..."

cat > /etc/nginx/sites-available/financaszen << EOF
server {
    listen 80;
    server_name $DOMAIN;

    # Redirecionar para HTTPS
    return 301 https://\$host\$request_uri;
}

server {
    listen 443 ssl;
    server_name $DOMAIN;

    # SSL - ajuste os caminhos dos certificados
    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Proxy para o Next.js
    location / {
        proxy_pass http://localhost:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    # Arquivos estáticos com cache
    location /_next/static {
        proxy_pass http://localhost:$PORT;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
EOF

# Ativar o site
ln -sf /etc/nginx/sites-available/financaszen /etc/nginx/sites-enabled/

# Testar configuração
nginx -t && systemctl reload nginx

echo "Nginx configurado!"
echo ""
echo "Se não tiver SSL ainda, instale com:"
echo "  certbot --nginx -d $DOMAIN"
