# 🎯 PASSO A PASSO SIMPLES

## ⚠️ VOCÊ ESTÁ NO SEU MAC! Precisa conectar ao servidor primeiro.

---

## PASSO 1: Conectar ao Servidor KVM

Abra o Terminal no seu Mac e digite:

```bash
ssh root@72.60.195.200
```

Quando pedir a senha, digite:
```
Ch@#horst1977#@
```

Você verá algo como:
```
root@srv1332404:~#
```

Agora você está NO SERVIDOR! ✅

---

## PASSO 2: Verificar se está no servidor

Digite:
```bash
hostname
```

Deve retornar algo como: `srv1332404` ou similar (NÃO deve ser o nome do seu Mac)

---

## PASSO 3: Executar Comandos (UM POR VEZ)

Agora que está no servidor, execute estes comandos UM POR VEZ:

### 3.1 Fazer Backup

```bash
mkdir -p /root/backups-migracao/postgres
```

```bash
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" pg_dump -h 127.0.0.1 -U postgres -d postgres -F c -f "/root/backups-migracao/postgres/backup_$(date +%Y%m%d_%H%M%S).dump"
```

```bash
echo "✅ Backup criado"
```

### 3.2 Configurar Nginx

```bash
cat > /etc/nginx/conf.d/financaskvm-proxy.conf << 'EOF'
server {
    listen 80;
    server_name financaskvm.72.60.195.200.sslip.io;
    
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
```

```bash
nginx -t
```

```bash
systemctl reload nginx
```

```bash
echo "✅ Nginx configurado"
```

### 3.3 Instalar SSL

```bash
apt-get update && apt-get install -y certbot python3-certbot-nginx
```

```bash
certbot --nginx --non-interactive --agree-tos --email chorstconsult@gmail.com --domains financaskvm.72.60.195.200.sslip.io --redirect
```

```bash
echo "✅ SSL instalado"
```

### 3.4 Atualizar .env.production

```bash
sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL=https://financaskvm.72.60.195.200.sslip.io|' /root/financaskvm/.env.production
```

```bash
grep NEXTAUTH_URL /root/financaskvm/.env.production
```

```bash
echo "✅ .env atualizado"
```

### 3.5 Configurar Backup Automático

```bash
mkdir -p /root/backups/postgres /root/backups/app
```

```bash
cat > /root/backup-financaskvm.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/root/backups"
DATE=$(date +%Y%m%d_%H%M%S)

echo "🔄 Fazendo backup..."
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f "$BACKUP_DIR/postgres/financaskvm_$DATE.dump"

tar -czf "$BACKUP_DIR/app/financaskvm_$DATE.tar.gz" \
  -C /root/financaskvm \
  --exclude=node_modules --exclude=.next --exclude=.git .

find "$BACKUP_DIR/postgres" -name "*.dump" -mtime +7 -delete
find "$BACKUP_DIR/app" -name "*.tar.gz" -mtime +7 -delete

echo "✅ Backup concluído: $(date)"
EOF
```

```bash
chmod +x /root/backup-financaskvm.sh
```

```bash
(crontab -l 2>/dev/null | grep -v backup-financaskvm.sh; echo "0 3 * * * /root/backup-financaskvm.sh >> /var/log/backup.log 2>&1") | crontab -
```

```bash
/root/backup-financaskvm.sh
```

```bash
echo "✅ Backup automático configurado"
```

### 3.6 Configurar Firewall

```bash
apt-get install -y ufw
```

```bash
ufw --force reset
```

```bash
ufw default deny incoming && ufw default allow outgoing
```

```bash
ufw allow 22/tcp
```

```bash
ufw allow 80/tcp
```

```bash
ufw allow 443/tcp
```

```bash
ufw allow 8083/tcp
```

```bash
ufw --force enable
```

```bash
echo "✅ Firewall configurado"
```

### 3.7 Reiniciar Aplicação

```bash
cd /root/financaskvm
```

```bash
pm2 restart financaskvm
```

```bash
pm2 save
```

```bash
echo "✅ Aplicação reiniciada"
```

---

## PASSO 4: Verificar Resultado

```bash
pm2 list
```

```bash
systemctl status nginx
```

```bash
curl -I https://financaskvm.72.60.195.200.sslip.io
```

---

## PASSO 5: Testar no Navegador

Abra no seu navegador:

```
https://financaskvm.72.60.195.200.sslip.io
```

Deve aparecer:
- ✅ Cadeado SSL 🔒
- ✅ Página carrega
- ✅ Login funciona
- ✅ Dados são salvos

---

## 🎉 PRONTO!

Sua aplicação agora está:
- ✅ Com HTTPS
- ✅ Com backup automático
- ✅ Com firewall
- ✅ Gerenciada pelo HestiaCP

---

## 📊 Resumo dos Comandos

Se quiser executar tudo de uma vez (APENAS NO SERVIDOR):

```bash
# Conectar primeiro
ssh root@72.60.195.200

# Depois executar (copie tudo de uma vez)
mkdir -p /root/backups-migracao/postgres && \
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" pg_dump -h 127.0.0.1 -U postgres -d postgres -F c -f "/root/backups-migracao/postgres/backup_$(date +%Y%m%d_%H%M%S).dump" && \
cat > /etc/nginx/conf.d/financaskvm-proxy.conf << 'EOF'
server {
    listen 80;
    server_name financaskvm.72.60.195.200.sslip.io;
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
nginx -t && systemctl reload nginx && \
apt-get update && apt-get install -y certbot python3-certbot-nginx && \
certbot --nginx --non-interactive --agree-tos --email chorstconsult@gmail.com --domains financaskvm.72.60.195.200.sslip.io --redirect && \
sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL=https://financaskvm.72.60.195.200.sslip.io|' /root/financaskvm/.env.production && \
cd /root/financaskvm && pm2 restart financaskvm && pm2 save && \
echo "✅ CONFIGURAÇÃO CONCLUÍDA! Acesse: https://financaskvm.72.60.195.200.sslip.io"
```
