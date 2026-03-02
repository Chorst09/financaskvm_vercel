# Guia de Migração para Novo Servidor KVM

## 📋 Pré-requisitos

- Node.js 20+ instalado
- PostgreSQL 14+ (ou acesso a banco de dados PostgreSQL)
- PM2 instalado globalmente: `npm install -g pm2`
- Docker (opcional, para containerização)
- Git configurado

## 🚀 Passos de Migração

### 1. Clonar o Repositório

```bash
cd /root
git clone https://github.com/[seu-usuario]/[seu-repo].git financaskvm
cd financaskvm
```

### 2. Configurar Variáveis de Ambiente

```bash
# Copiar template de produção
cp .env.production.example .env.production

# Editar com as credenciais do novo servidor
nano .env.production
```

**Variáveis necessárias:**
- `DATABASE_URL` - String de conexão PostgreSQL
- `NEXTAUTH_URL` - URL do servidor (ex: http://[IP]:3000)
- `NEXTAUTH_SECRET` - Gerar com: `openssl rand -base64 32`
- Outras chaves de API conforme necessário

### 3. Instalar Dependências

```bash
npm ci --legacy-peer-deps
```

### 4. Configurar Banco de Dados

```bash
# Gerar Prisma Client
npx prisma generate

# Executar migrações
npx prisma migrate deploy

# Se migrate falhar, usar db push como fallback
npx prisma db push
```

### 5. Build da Aplicação

```bash
npm run build
```

### 6. Configurar PM2

```bash
# Criar arquivo de configuração PM2
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'financaskvm',
    script: 'npm',
    args: 'start',
    cwd: '/root/financaskvm',
    env: {
      NODE_ENV: 'production'
    },
    instances: 1,
    exec_mode: 'fork',
    max_memory_restart: '1G',
    error_file: '/var/log/pm2/financaskvm-error.log',
    out_file: '/var/log/pm2/financaskvm-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
};
EOF

# Iniciar com PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### 7. Configurar Nginx (Reverse Proxy)

```bash
# Criar configuração Nginx
sudo nano /etc/nginx/sites-available/financaskvm

# Adicionar:
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Ativar site
sudo ln -s /etc/nginx/sites-available/financaskvm /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 8. Verificar Saúde da Aplicação

```bash
# Verificar status PM2
pm2 status

# Ver logs
pm2 logs financaskvm

# Testar endpoint
curl http://localhost:3000
```

## 🔄 Configurar GitHub Actions para Deploy Automático

1. Adicionar secrets no GitHub:
   - `KVM_HOST` - IP do novo servidor
   - `KVM_USER` - Usuário SSH (ex: root)
   - `KVM_SSH_KEY` - Chave privada SSH

2. O workflow `.github/workflows/deploy-kvm.yml` fará deploy automático ao fazer push para `main`

## 📊 Backup e Restauração

### Fazer Backup do Banco

```bash
# Backup completo
pg_dump -U [user] -h [host] [database] > backup-$(date +%Y%m%d-%H%M%S).sql

# Com compressão
pg_dump -U [user] -h [host] [database] | gzip > backup-$(date +%Y%m%d-%H%M%S).sql.gz
```

### Restaurar Banco

```bash
# De arquivo SQL
psql -U [user] -h [host] [database] < backup.sql

# De arquivo comprimido
gunzip -c backup.sql.gz | psql -U [user] -h [host] [database]
```

## 🐳 Alternativa: Deploy com Docker

```bash
# Build da imagem
docker build -t financaskvm:latest .

# Executar container
docker run -d \
  --name financaskvm \
  -p 3000:3000 \
  --env-file .env.production \
  -v /root/financaskvm/data:/app/data \
  financaskvm:latest

# Ver logs
docker logs -f financaskvm
```

## ✅ Checklist de Migração

- [ ] Repositório clonado
- [ ] `.env.production` configurado com credenciais
- [ ] Dependências instaladas (`npm ci`)
- [ ] Banco de dados migrado (`prisma migrate deploy`)
- [ ] Build realizado (`npm run build`)
- [ ] PM2 configurado e iniciado
- [ ] Nginx configurado como reverse proxy
- [ ] Aplicação respondendo em http://[IP]:3000
- [ ] GitHub secrets configurados para CI/CD
- [ ] Backup do banco realizado
- [ ] Testes de funcionalidade básica realizados

## 🆘 Troubleshooting

### Erro: "ChunkLoadError"
```bash
rm -rf .next
npm run build
pm2 restart financaskvm
```

### Erro: "Database connection failed"
```bash
# Verificar string de conexão
echo $DATABASE_URL

# Testar conexão
psql $DATABASE_URL -c "SELECT 1"
```

### Erro: "Port 3000 already in use"
```bash
# Encontrar processo usando porta
lsof -i :3000

# Matar processo
kill -9 [PID]
```

### PM2 não inicia
```bash
# Verificar logs
pm2 logs

# Reiniciar PM2
pm2 kill
pm2 start ecosystem.config.js
```

## 📞 Suporte

Para problemas durante a migração, verifique:
1. Logs do PM2: `pm2 logs financaskvm`
2. Logs do Nginx: `sudo tail -f /var/log/nginx/error.log`
3. Conectividade do banco: `psql $DATABASE_URL -c "SELECT 1"`
4. Variáveis de ambiente: `env | grep -E "DATABASE|NEXTAUTH|NODE"`
