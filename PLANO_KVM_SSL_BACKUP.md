# 🔒 PLANO: KVM + SSL + Backup

## Data: 11 de Fevereiro de 2026
## Objetivo: Manter apenas KVM com segurança profissional

---

## 📋 CHECKLIST GERAL

### Fase 1: Verificação (AGORA)
- [ ] Verificar painéis instalados no servidor
- [ ] Verificar portas abertas
- [ ] Verificar serviços rodando
- [ ] Verificar espaço em disco

### Fase 2: SSL/HTTPS (1-2 horas)
- [ ] Instalar Nginx
- [ ] Configurar reverse proxy
- [ ] Instalar Certbot
- [ ] Gerar certificado SSL
- [ ] Configurar renovação automática

### Fase 3: Backup (30 minutos)
- [ ] Criar script de backup do PostgreSQL
- [ ] Configurar cron job diário
- [ ] Testar restauração
- [ ] Configurar retenção (7 dias)

### Fase 4: Monitoramento (1 hora)
- [ ] Instalar Uptime Kuma (opcional)
- [ ] Configurar alertas
- [ ] Monitorar uso de recursos

### Fase 5: Desativar Coolify
- [ ] Exportar dados do Neon (se houver)
- [ ] Importar no PostgreSQL KVM
- [ ] Desativar projeto no Coolify
- [ ] Atualizar DNS (se aplicável)

---

## 🔍 VERIFICAÇÃO DO SERVIDOR

Vou conectar no servidor para verificar o que já está instalado.


### Como verificar o servidor:

```bash
# Conectar via SSH
ssh root@72.60.195.200

# Verificar painéis instalados
ls /usr/local/cpanel 2>/dev/null && echo "cPanel instalado"
ls /usr/local/psa 2>/dev/null && echo "Plesk instalado"
ls /usr/local/hestia 2>/dev/null && echo "HestiaCP instalado"
systemctl status webmin 2>/dev/null | grep Active
systemctl status lscpd 2>/dev/null | grep Active  # CyberPanel

# Verificar serviços
systemctl status nginx
systemctl status apache2
systemctl status postgresql
pm2 list

# Verificar portas abertas
ss -tulpn | grep LISTEN
```

---

## 🔒 PARTE 1: ADICIONAR SSL/HTTPS

### Opção A: Com Nginx (Recomendado)

#### Passo 1: Instalar Nginx

```bash
# Conectar ao servidor
ssh root@72.60.195.200

# Atualizar sistema
apt update && apt upgrade -y

# Instalar Nginx
apt install nginx -y

# Verificar status
systemctl status nginx
```

#### Passo 2: Configurar Reverse Proxy

```bash
# Criar configuração
nano /etc/nginx/sites-available/financaskvm
```

Adicionar:

```nginx
server {
    listen 80;
    server_name financaskvm.72.60.195.200.sslip.io;

    location / {
        proxy_pass http://localhost:3000;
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
```

```bash
# Ativar configuração
ln -s /etc/nginx/sites-available/financaskvm /etc/nginx/sites-enabled/

# Testar configuração
nginx -t

# Reiniciar Nginx
systemctl restart nginx
```

#### Passo 3: Instalar Certbot (SSL)

```bash
# Instalar Certbot
apt install certbot python3-certbot-nginx -y

# Gerar certificado SSL
certbot --nginx -d financaskvm.72.60.195.200.sslip.io

# Seguir instruções:
# - Email: seu-email@exemplo.com
# - Aceitar termos: Y
# - Compartilhar email: N (opcional)
# - Redirect HTTP para HTTPS: 2 (sim)
```

#### Passo 4: Configurar Renovação Automática

```bash
# Testar renovação
certbot renew --dry-run

# Verificar cron job (já configurado automaticamente)
systemctl status certbot.timer
```

#### Passo 5: Atualizar .env.production

```bash
cd /root/financaskvm
nano .env.production
```

Alterar:
```
NEXTAUTH_URL=https://financaskvm.72.60.195.200.sslip.io
```

```bash
# Reiniciar aplicação
pm2 restart financaskvm
```


---

## 💾 PARTE 2: BACKUP AUTOMÁTICO

### Script de Backup do PostgreSQL

```bash
# Criar diretório de backups
mkdir -p /root/backups/postgres
mkdir -p /root/backups/app

# Criar script de backup
nano /root/backup-financaskvm.sh
```

Adicionar:

```bash
#!/bin/bash

# Configurações
BACKUP_DIR="/root/backups"
POSTGRES_DIR="$BACKUP_DIR/postgres"
APP_DIR="$BACKUP_DIR/app"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=7

# Criar diretórios se não existirem
mkdir -p $POSTGRES_DIR
mkdir -p $APP_DIR

echo "🔄 Iniciando backup - $DATE"

# Backup do PostgreSQL
echo "📊 Backup do banco de dados..."
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f "$POSTGRES_DIR/financaskvm_$DATE.dump"

if [ $? -eq 0 ]; then
    echo "✅ Backup do banco concluído"
else
    echo "❌ Erro no backup do banco"
    exit 1
fi

# Backup dos arquivos da aplicação (opcional)
echo "📁 Backup dos arquivos..."
tar -czf "$APP_DIR/financaskvm_$DATE.tar.gz" \
  -C /root/financaskvm \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  .

if [ $? -eq 0 ]; then
    echo "✅ Backup dos arquivos concluído"
else
    echo "❌ Erro no backup dos arquivos"
fi

# Remover backups antigos (manter últimos 7 dias)
echo "🗑️ Removendo backups antigos..."
find $POSTGRES_DIR -name "*.dump" -mtime +$RETENTION_DAYS -delete
find $APP_DIR -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete

# Estatísticas
echo ""
echo "📊 Estatísticas:"
echo "Backups do banco: $(ls -1 $POSTGRES_DIR | wc -l)"
echo "Backups de arquivos: $(ls -1 $APP_DIR | wc -l)"
echo "Espaço usado: $(du -sh $BACKUP_DIR | cut -f1)"
echo ""
echo "✅ Backup concluído com sucesso!"
```

```bash
# Dar permissão de execução
chmod +x /root/backup-financaskvm.sh

# Testar backup
/root/backup-financaskvm.sh
```

### Configurar Cron Job (Backup Diário)

```bash
# Editar crontab
crontab -e
```

Adicionar (backup diário às 3h da manhã):

```cron
# Backup diário do Financas KVM
0 3 * * * /root/backup-financaskvm.sh >> /var/log/backup-financaskvm.log 2>&1
```

### Script de Restauração

```bash
# Criar script de restauração
nano /root/restore-financaskvm.sh
```

Adicionar:

```bash
#!/bin/bash

if [ -z "$1" ]; then
    echo "❌ Uso: $0 <arquivo_backup.dump>"
    echo ""
    echo "Backups disponíveis:"
    ls -lh /root/backups/postgres/*.dump
    exit 1
fi

BACKUP_FILE=$1

if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Arquivo não encontrado: $BACKUP_FILE"
    exit 1
fi

echo "⚠️  ATENÇÃO: Isso vai SOBRESCREVER o banco atual!"
echo "Backup: $BACKUP_FILE"
read -p "Deseja continuar? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo "❌ Restauração cancelada"
    exit 0
fi

echo "🔄 Restaurando banco de dados..."

# Parar aplicação
pm2 stop financaskvm

# Dropar e recriar banco (cuidado!)
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
psql -h 127.0.0.1 -U postgres -c "DROP DATABASE IF EXISTS postgres_backup;"

PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
psql -h 127.0.0.1 -U postgres -c "CREATE DATABASE postgres_backup;"

# Restaurar backup
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_restore -h 127.0.0.1 -U postgres -d postgres_backup -c "$BACKUP_FILE"

if [ $? -eq 0 ]; then
    echo "✅ Restauração concluída"
    echo "⚠️  Banco restaurado em: postgres_backup"
    echo "⚠️  Atualize DATABASE_URL para usar o banco restaurado"
else
    echo "❌ Erro na restauração"
fi

# Reiniciar aplicação
pm2 restart financaskvm

echo "✅ Processo concluído"
```

```bash
# Dar permissão
chmod +x /root/restore-financaskvm.sh
```


---

## 📊 PARTE 3: MONITORAMENTO (OPCIONAL)

### Opção A: Uptime Kuma (Painel Visual)

```bash
# Instalar Docker (se não tiver)
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Instalar Uptime Kuma
docker run -d --restart=always \
  -p 3001:3001 \
  -v uptime-kuma:/app/data \
  --name uptime-kuma \
  louislam/uptime-kuma:1

# Acessar: http://72.60.195.200:3001
```

### Opção B: Script de Monitoramento Simples

```bash
# Criar script de monitoramento
nano /root/monitor-financaskvm.sh
```

Adicionar:

```bash
#!/bin/bash

echo "🔍 Status do Financas KVM - $(date)"
echo "=================================="
echo ""

# Verificar aplicação
echo "📱 Aplicação:"
pm2 list | grep financaskvm
echo ""

# Verificar Nginx
echo "🌐 Nginx:"
systemctl status nginx | grep Active
echo ""

# Verificar PostgreSQL
echo "💾 PostgreSQL:"
systemctl status postgresql | grep Active
echo ""

# Verificar espaço em disco
echo "💿 Espaço em Disco:"
df -h / | tail -1
echo ""

# Verificar memória
echo "🧠 Memória:"
free -h | grep Mem
echo ""

# Verificar último backup
echo "💾 Último Backup:"
ls -lht /root/backups/postgres/*.dump | head -1
echo ""

# Testar aplicação
echo "🌐 Teste de Conectividade:"
curl -s -o /dev/null -w "Status: %{http_code}\n" http://localhost:3000/api/health
echo ""

echo "✅ Monitoramento concluído"
```

```bash
# Dar permissão
chmod +x /root/monitor-financaskvm.sh

# Executar
/root/monitor-financaskvm.sh
```

---

## 🔥 FIREWALL (SEGURANÇA ADICIONAL)

```bash
# Instalar UFW
apt install ufw -y

# Configurar regras
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow 80/tcp
ufw allow 443/tcp

# Ativar firewall
ufw enable

# Verificar status
ufw status
```

---

## 📋 CHECKLIST DE VERIFICAÇÃO

### Após SSL
- [ ] Acessar https://financaskvm.72.60.195.200.sslip.io
- [ ] Verificar cadeado verde no navegador
- [ ] Testar login
- [ ] Testar criação de transação
- [ ] Verificar se previsões salvam

### Após Backup
- [ ] Executar backup manual: `/root/backup-financaskvm.sh`
- [ ] Verificar arquivo criado: `ls -lh /root/backups/postgres/`
- [ ] Testar restauração em banco de teste
- [ ] Verificar cron job: `crontab -l`

### Segurança
- [ ] Firewall ativo: `ufw status`
- [ ] SSL válido: verificar no navegador
- [ ] Portas fechadas: `nmap 72.60.195.200`
- [ ] Backup funcionando: verificar logs

---

## 🎯 RESUMO DOS COMANDOS

### Conectar ao servidor
```bash
ssh root@72.60.195.200
```

### Verificar status
```bash
pm2 list
systemctl status nginx
systemctl status postgresql
```

### Fazer backup manual
```bash
/root/backup-financaskvm.sh
```

### Ver logs
```bash
pm2 logs financaskvm
tail -f /var/log/nginx/access.log
tail -f /var/log/backup-financaskvm.log
```

### Reiniciar serviços
```bash
pm2 restart financaskvm
systemctl restart nginx
systemctl restart postgresql
```

---

## 📞 PRÓXIMOS PASSOS

1. **AGORA**: Verificar o que já está instalado no servidor
2. **HOJE**: Instalar Nginx + SSL
3. **HOJE**: Configurar backup automático
4. **AMANHÃ**: Testar tudo
5. **DEPOIS**: Desativar Coolify

**Quer que eu crie um script automatizado para fazer tudo isso?**

