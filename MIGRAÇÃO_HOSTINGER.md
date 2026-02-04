# Migração para Servidor KVM Hostinger

## 1. Configuração Inicial do Servidor

### Conectar ao servidor via SSH
```bash
ssh root@SEU_IP_SERVIDOR
```

### Atualizar o sistema
```bash
apt update && apt upgrade -y
```

### Instalar dependências essenciais
```bash
# Node.js (versão 18 LTS)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs

# PM2 para gerenciar processos
npm install -g pm2

# Nginx como proxy reverso
apt install nginx -y

# PostgreSQL
apt install postgresql postgresql-contrib -y

# Git
apt install git -y

# Certbot para SSL
apt install certbot python3-certbot-nginx -y
```

## 2. Configuração do PostgreSQL

### Configurar PostgreSQL
```bash
# Entrar como usuário postgres
sudo -u postgres psql

# Criar banco de dados e usuário
CREATE DATABASE financas_zen;
CREATE USER financas_user WITH ENCRYPTED PASSWORD 'SUA_SENHA_SEGURA';
GRANT ALL PRIVILEGES ON DATABASE financas_zen TO financas_user;
ALTER USER financas_user CREATEDB;
\q
```

### Configurar acesso remoto (se necessário)
```bash
# Editar postgresql.conf
nano /etc/postgresql/*/main/postgresql.conf
# Alterar: listen_addresses = 'localhost' para listen_addresses = '*'

# Editar pg_hba.conf
nano /etc/postgresql/*/main/pg_hba.conf
# Adicionar: host all all 0.0.0.0/0 md5

# Reiniciar PostgreSQL
systemctl restart postgresql
```

## 3. Configuração do Nginx

### Criar configuração do site
```bash
nano /etc/nginx/sites-available/financas-zen
```

Conteúdo do arquivo:
```nginx
server {
    listen 80;
    server_name SEU_DOMINIO.com www.SEU_DOMINIO.com;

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
        proxy_read_timeout 86400;
    }
}
```

### Ativar o site
```bash
ln -s /etc/nginx/sites-available/financas-zen /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

## 4. Deploy da Aplicação

### Clonar o repositório
```bash
cd /var/www
git clone SEU_REPOSITORIO_GIT financas-zen
cd financas-zen
```

### Instalar dependências
```bash
npm install
```

### Configurar variáveis de ambiente
```bash
cp .env.local.example .env.local
nano .env.local
```

Configurar as variáveis:
```env
# Database
DATABASE_URL=postgresql://financas_user:SUA_SENHA_SEGURA@localhost:5432/financas_zen

# NextAuth
NEXTAUTH_URL=https://SEU_DOMINIO.com
NEXTAUTH_SECRET=GERAR_NOVA_SECRET_SEGURA

# Outras configurações...
```

### Executar migrações do banco
```bash
npx prisma generate
npx prisma db push
```

### Build da aplicação
```bash
npm run build
```

## 5. Configuração do PM2

### Criar arquivo de configuração do PM2
```bash
nano ecosystem.config.js
```

Conteúdo:
```javascript
module.exports = {
  apps: [{
    name: 'financas-zen',
    script: 'npm',
    args: 'start',
    cwd: '/var/www/financas-zen',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
}
```

### Iniciar aplicação com PM2
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 6. Configuração SSL com Let's Encrypt

```bash
certbot --nginx -d SEU_DOMINIO.com -d www.SEU_DOMINIO.com
```

## 7. Configuração de Firewall

```bash
# UFW (Ubuntu Firewall)
ufw allow ssh
ufw allow 'Nginx Full'
ufw enable
```

## 8. Backup e Monitoramento

### Script de backup automático
```bash
nano /root/backup-db.sh
```

Conteúdo:
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -U financas_user -h localhost financas_zen > /root/backups/financas_zen_$DATE.sql
find /root/backups -name "*.sql" -mtime +7 -delete
```

### Configurar cron para backup diário
```bash
crontab -e
# Adicionar: 0 2 * * * /root/backup-db.sh
```

## 9. Migração dos Dados

### Exportar dados do ambiente atual
No ambiente atual, execute:
```bash
# Se usando Neon/PostgreSQL
pg_dump "SUA_DATABASE_URL_ATUAL" > backup_dados.sql

# Ou usar o sistema de backup da aplicação
npm run create-backup
```

### Importar dados no novo servidor
```bash
# Importar dump SQL
psql -U financas_user -h localhost -d financas_zen < backup_dados.sql

# Ou usar o sistema de importação da aplicação
npm run import-backup
```

## 10. Verificações Finais

### Testar a aplicação
1. Acesse https://SEU_DOMINIO.com
2. Teste login/cadastro
3. Verifique funcionalidades principais
4. Teste backup/restore

### Monitorar logs
```bash
# Logs da aplicação
pm2 logs financas-zen

# Logs do Nginx
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# Logs do PostgreSQL
tail -f /var/log/postgresql/postgresql-*.log
```

## 11. Configurações Adicionais

### Otimização do PostgreSQL
```bash
nano /etc/postgresql/*/main/postgresql.conf
```

Ajustar conforme recursos do servidor:
```
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
```

### Configurar logrotate
```bash
nano /etc/logrotate.d/financas-zen
```

```
/var/www/financas-zen/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
}
```

## Comandos Úteis

```bash
# Reiniciar aplicação
pm2 restart financas-zen

# Ver status
pm2 status

# Ver logs em tempo real
pm2 logs financas-zen --lines 100

# Recarregar Nginx
systemctl reload nginx

# Verificar status dos serviços
systemctl status nginx
systemctl status postgresql
```

## Troubleshooting

### Problemas comuns:
1. **Erro de conexão com banco**: Verificar credenciais e configuração do PostgreSQL
2. **Erro 502 Bad Gateway**: Verificar se a aplicação está rodando na porta correta
3. **Problemas de SSL**: Renovar certificado com `certbot renew`
4. **Falta de memória**: Ajustar configurações do PM2 e PostgreSQL

### Logs importantes:
- `/var/log/nginx/error.log`
- `pm2 logs`
- `/var/log/postgresql/postgresql-*.log`