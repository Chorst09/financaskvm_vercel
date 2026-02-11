# 🚀 Pós-Instalação HestiaCP via Hostinger

## Data: 11 de Fevereiro de 2026
## Status: Aguardando instalação pelo painel Hostinger

---

## ✅ VANTAGENS DE INSTALAR PELO PAINEL HOSTINGER

- ✅ Instalação automática e otimizada
- ✅ Sem conflitos de portas
- ✅ Configuração pré-testada
- ✅ Suporte da Hostinger
- ✅ Mais rápido e confiável
- ✅ Sem erros de dependências

---

## 📋 APÓS A INSTALAÇÃO DO HESTIACP

### PASSO 1: Acessar o HestiaCP

```
URL: https://72.60.195.200:8083
Usuário: (fornecido pela Hostinger)
Senha: (fornecida pela Hostinger)
```

**Anote as credenciais fornecidas pela Hostinger!**

---

### PASSO 2: Conectar via SSH

```bash
ssh root@72.60.195.200
# Senha: Ch@#horst1977#@
```

---

### PASSO 3: Configurar Nginx para a Aplicação

Cole este comando no SSH:

```bash
cat > /etc/nginx/conf.d/financaskvm-proxy.conf << 'NGINX_CONFIG'
server {
    listen 80;
    server_name financaskvm.72.60.195.200.sslip.io;

    # Logs
    access_log /var/log/nginx/financaskvm-access.log;
    error_log /var/log/nginx/financaskvm-error.log;

    # Proxy para aplicação Node.js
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
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Health check
    location /api/health {
        proxy_pass http://127.0.0.1:3000/api/health;
        access_log off;
    }
}
NGINX_CONFIG
```

Depois:

```bash
# Testar configuração
nginx -t

# Recarregar Nginx
systemctl reload nginx
```

---

### PASSO 4: Adicionar SSL via HestiaCP

**Opção A: Via Interface Web (Recomendado)**

1. Acesse HestiaCP: `https://72.60.195.200:8083`
2. Vá em **WEB** → **Add Web Domain**
3. Preencha:
   - Domain: `financaskvm.72.60.195.200.sslip.io`
   - Enable SSL: ✅ Sim
   - Enable Let's Encrypt: ✅ Sim
4. Clique em **Save**

**Opção B: Via Linha de Comando**

```bash
# Instalar SSL com Certbot
certbot --nginx \
    --non-interactive \
    --agree-tos \
    --email chorstconsult@gmail.com \
    --domains financaskvm.72.60.195.200.sslip.io \
    --redirect
```

---

### PASSO 5: Atualizar .env.production

```bash
# Fazer backup
cp /root/financaskvm/.env.production /root/financaskvm/.env.production.backup

# Atualizar URL para HTTPS
sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL=https://financaskvm.72.60.195.200.sslip.io|' /root/financaskvm/.env.production

# Verificar mudança
grep NEXTAUTH_URL /root/financaskvm/.env.production
```

---

### PASSO 6: Reiniciar Aplicação

```bash
# Reiniciar PM2
pm2 restart financaskvm

# Verificar status
pm2 list

# Ver logs
pm2 logs financaskvm --lines 50
```

---

### PASSO 7: Configurar Backup Automático

**Opção A: Via HestiaCP (Recomendado)**

1. Acesse HestiaCP
2. Vá em **Settings** → **Backup**
3. Configure:
   - Backup Time: `03:00` (3h da manhã)
   - Backup Retention: `7` dias
   - Include Databases: ✅ Sim
4. Clique em **Save**

**Opção B: Script Manual**

```bash
# Criar script de backup
cat > /root/backup-financaskvm.sh << 'BACKUP_SCRIPT'
#!/bin/bash

# Configurações
BACKUP_DIR="/root/backups"
POSTGRES_DIR="$BACKUP_DIR/postgres"
APP_DIR_BACKUP="$BACKUP_DIR/app"
APP_SOURCE="/root/financaskvm"
RETENTION_DAYS=7
DATE=$(date +%Y%m%d_%H%M%S)

# Criar diretórios
mkdir -p "$POSTGRES_DIR" "$APP_DIR_BACKUP"

# Backup PostgreSQL
echo "🔄 Backup PostgreSQL..."
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f "$POSTGRES_DIR/financaskvm_$DATE.dump"

# Backup aplicação
echo "🔄 Backup aplicação..."
tar -czf "$APP_DIR_BACKUP/financaskvm_$DATE.tar.gz" \
  -C "$APP_SOURCE" \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  .

# Remover backups antigos
find "$POSTGRES_DIR" -name "*.dump" -mtime +$RETENTION_DAYS -delete
find "$APP_DIR_BACKUP" -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete

echo "✅ Backup concluído!"
du -sh "$POSTGRES_DIR" "$APP_DIR_BACKUP"
BACKUP_SCRIPT

# Dar permissão
chmod +x /root/backup-financaskvm.sh

# Adicionar ao crontab (3h da manhã)
(crontab -l 2>/dev/null | grep -v backup-financaskvm.sh; echo "0 3 * * * /root/backup-financaskvm.sh >> /var/log/backup-financaskvm.log 2>&1") | crontab -

# Fazer primeiro backup
/root/backup-financaskvm.sh
```

---

### PASSO 8: Verificar Tudo Funcionando

```bash
# Verificar Nginx
systemctl status nginx

# Verificar PM2
pm2 list

# Verificar PostgreSQL
systemctl status postgresql

# Verificar SSL
certbot certificates

# Testar acesso HTTPS
curl -I https://financaskvm.72.60.195.200.sslip.io

# Verificar backup
ls -lh /root/backups/postgres/
```

---

## 🧪 TESTES FINAIS

### 1. Testar Acesso HTTPS

```bash
# No terminal
curl -I https://financaskvm.72.60.195.200.sslip.io

# Deve retornar: HTTP/2 200
```

### 2. Testar no Navegador

1. Abra: `https://financaskvm.72.60.195.200.sslip.io`
2. Verifique o cadeado 🔒 (SSL válido)
3. Faça login
4. Crie uma transação de teste
5. Recarregue a página
6. Verifique se a transação foi salva

### 3. Testar Health Check

```bash
curl https://financaskvm.72.60.195.200.sslip.io/api/health
```

---

## 📊 INFORMAÇÕES IMPORTANTES

### URLs de Acesso

```
🌐 Aplicação:
   https://financaskvm.72.60.195.200.sslip.io

🖥️  HestiaCP:
   https://72.60.195.200:8083
   Usuário: (fornecido pela Hostinger)
   Senha: (fornecida pela Hostinger)
```

### Portas Abertas

```
22   - SSH
80   - HTTP (redireciona para HTTPS)
443  - HTTPS (aplicação)
8083 - HestiaCP (painel)
3000 - Node.js (apenas localhost)
5432 - PostgreSQL (apenas localhost)
```

### Diretórios Importantes

```
/root/financaskvm/              - Aplicação
/root/backups/                  - Backups
/var/log/nginx/                 - Logs Nginx
/var/log/hestia/                - Logs HestiaCP
/etc/nginx/conf.d/              - Configurações Nginx
```

---

## 🔧 COMANDOS ÚTEIS

### Gerenciar Aplicação

```bash
# Ver status
pm2 list

# Ver logs
pm2 logs financaskvm

# Reiniciar
pm2 restart financaskvm

# Parar
pm2 stop financaskvm

# Iniciar
pm2 start financaskvm
```

### Gerenciar Nginx

```bash
# Testar configuração
nginx -t

# Recarregar
systemctl reload nginx

# Reiniciar
systemctl restart nginx

# Ver logs
tail -f /var/log/nginx/financaskvm-error.log
```

### Gerenciar SSL

```bash
# Ver certificados
certbot certificates

# Renovar manualmente
certbot renew

# Renovar forçado
certbot renew --force-renewal
```

### Gerenciar Backup

```bash
# Fazer backup manual
/root/backup-financaskvm.sh

# Ver backups
ls -lh /root/backups/postgres/
ls -lh /root/backups/app/

# Ver log de backup
tail -f /var/log/backup-financaskvm.log
```

---

## ⚠️ PROBLEMAS COMUNS

### Erro: "502 Bad Gateway"

```bash
# Verificar se PM2 está rodando
pm2 list

# Se não estiver, iniciar
cd /root/financaskvm
pm2 start npm --name financaskvm -- start
```

### Erro: "SSL não funciona"

```bash
# Verificar certificado
certbot certificates

# Renovar
certbot renew --force-renewal

# Recarregar Nginx
systemctl reload nginx
```

### Erro: "Aplicação não salva dados"

```bash
# Verificar .env.production
cat /root/financaskvm/.env.production | grep DATABASE_URL

# Deve ser: postgresql://postgres:...@127.0.0.1:5432/postgres

# Verificar PostgreSQL
systemctl status postgresql

# Ver logs da aplicação
pm2 logs financaskvm
```

---

## ✅ CHECKLIST FINAL

Após completar todos os passos, verifique:

- [ ] HestiaCP instalado e acessível
- [ ] Nginx configurado como reverse proxy
- [ ] SSL instalado e funcionando
- [ ] Aplicação acessível via HTTPS
- [ ] Login funcionando
- [ ] Dados sendo salvos corretamente
- [ ] Backup automático configurado
- [ ] Firewall ativo
- [ ] PM2 rodando
- [ ] PostgreSQL rodando

---

## 🎯 RESULTADO ESPERADO

```
✅ Aplicação: https://financaskvm.72.60.195.200.sslip.io
✅ SSL: Válido (Let's Encrypt)
✅ Backup: Automático (diário às 3h)
✅ Firewall: Ativo
✅ Painel: HestiaCP acessível
✅ Dados: Salvando corretamente
✅ Performance: Rápida (banco local)
✅ Segurança: HTTPS + Firewall
```

---

## 📞 PRÓXIMOS PASSOS

1. **Aguardar instalação do HestiaCP pela Hostinger**
2. **Anotar credenciais fornecidas**
3. **Executar passos 2-8 acima**
4. **Testar tudo funcionando**
5. **Pronto para produção!**

---

## 🎉 PARABÉNS!

Seu servidor estará profissional, seguro e com backup automático! 🚀
