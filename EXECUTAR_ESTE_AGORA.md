# 🚀 EXECUTE ESTE COMANDO AGORA

## Passo 1: Conectar ao servidor

Abra o Terminal e digite:

```bash
ssh root@72.60.195.200
```

Senha: `Ch@#horst1977#@`

---

## Passo 2: Executar o comando único

Copie e cole este comando completo:

```bash
cat > /etc/nginx/conf.d/financaskvm.conf << 'EOF'
server {
    listen 80;
    server_name 72.60.195.200;
    
    access_log /var/log/nginx/financaskvm-access.log;
    error_log /var/log/nginx/financaskvm-error.log;
    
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

nginx -t && \
systemctl reload nginx && \
sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL=http://72.60.195.200|' /root/financaskvm/.env.production && \
cd /root/financaskvm && \
pm2 restart financaskvm && \
sleep 3 && \
echo "" && \
echo "✅ PRONTO! Acesse: http://72.60.195.200" && \
echo "" && \
echo "🔑 Credenciais:" && \
echo "   Email: admin@financaszen.com" && \
echo "   Senha: Admin@123"
```

---

## Passo 3: Acessar a aplicação

Abra o navegador e acesse:

```
http://72.60.195.200
```

**Credenciais:**
- Email: `admin@financaszen.com`
- Senha: `Admin@123`

---

## ✅ Pronto!

Agora você pode acessar sem precisar da porta `:3000`!

---

## 🆘 Se der erro

Execute para ver os logs:

```bash
pm2 logs financaskvm --lines 30
```

E me envie a saída.
