#!/bin/bash
# EXECUTE ESTE COMANDO NO SERVIDOR KVM AGORA

cd /root/financaskvm

# 1. Configurar Nginx
cat > /etc/nginx/conf.d/financaskvm.conf << 'EOF'
server {
    listen 80;
    server_name 72.60.195.200;
    location / {
        proxy_pass http://127.0.0.1:3000;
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
EOF

# 2. Aplicar Nginx
nginx -t && systemctl reload nginx

# 3. Corrigir .env.production
sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL=http://72.60.195.200|' .env.production

# 4. Verificar se tem usuário admin
USER_COUNT=$(PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" psql -h 127.0.0.1 -U postgres -d postgres -t -c "SELECT COUNT(*) FROM \"User\" WHERE email='admin@financaszen.com';" 2>/dev/null | xargs)

if [ "$USER_COUNT" != "1" ]; then
    echo "⚠️  Criando usuário admin..."
    npm run seed
fi

# 5. Reiniciar aplicação
pm2 restart financaskvm
sleep 3

# 6. Mostrar resultado
echo ""
echo "✅ PRONTO!"
echo ""
echo "Acesse: http://72.60.195.200"
echo "Email: admin@financaszen.com"
echo "Senha: Admin@123"
echo ""
pm2 list | grep financaskvm
