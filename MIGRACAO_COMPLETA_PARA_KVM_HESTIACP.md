# 🔄 MIGRAÇÃO COMPLETA: Consolidar no KVM + HestiaCP

## Data: 11 de Fevereiro de 2026
## Objetivo: Trabalhar APENAS com KVM gerenciado pelo HestiaCP

---

## 📊 SITUAÇÃO ATUAL vs SITUAÇÃO FINAL

### ANTES (Situação Atual)

```
┌─────────────────────────────────────────────────┐
│  AMBIENTE 1: Coolify                            │
│  • URL: https://coolify.???                     │
│  • Banco: Neon (Cloud - AWS us-east-1)          │
│  • Deploy: Manual via dashboard                 │
│  • Status: 502 Bad Gateway                      │
│  • Dados: Possivelmente desatualizados          │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│  AMBIENTE 2: KVM Direto (72.60.195.200)         │
│  • URL: http://...sslip.io:3000 (SEM SSL)       │
│  • Banco: PostgreSQL Local (127.0.0.1:5432)     │
│  • Deploy: GitHub Actions (automático)          │
│  • Status: ✅ Funcionando                       │
│  • Dados: Atualizados e em uso                  │
└─────────────────────────────────────────────────┘

❌ PROBLEMA: Dois ambientes, dois bancos, dados inconsistentes
```

### DEPOIS (Situação Final)

```
┌─────────────────────────────────────────────────┐
│  AMBIENTE ÚNICO: KVM + HestiaCP                 │
│  • URL: https://financaskvm.72.60.195.200...    │
│  • Banco: PostgreSQL Local (127.0.0.1:5432)     │
│  • Deploy: GitHub Actions (automático)          │
│  • Painel: HestiaCP (gerenciamento)             │
│  • SSL: Let's Encrypt (automático)              │
│  • Backup: Automático (diário)                  │
│  • Status: ✅ Profissional e Seguro             │
└─────────────────────────────────────────────────┘

✅ SOLUÇÃO: Um ambiente, um banco, dados consistentes
```

---

## 🎯 PLANO DE MIGRAÇÃO (5 FASES)


### FASE 1: PREPARAÇÃO (Antes de Instalar HestiaCP)

**Objetivo:** Garantir que não vamos perder nenhum dado

#### 1.1 Fazer Backup Completo do KVM

```bash
# Conectar ao servidor KVM
ssh root@72.60.195.200

# Criar diretório de backups
mkdir -p /root/backups-migracao/{postgres,app,configs}

# Backup do PostgreSQL (banco atual em uso)
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f "/root/backups-migracao/postgres/financaskvm_pre_hestia_$(date +%Y%m%d_%H%M%S).dump"

# Backup da aplicação
tar -czf /root/backups-migracao/app/financaskvm_$(date +%Y%m%d_%H%M%S).tar.gz \
  -C /root/financaskvm \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  .

# Backup de todos os .env
cp /root/financaskvm/.env.production /root/backups-migracao/configs/
cp /root/financaskvm/.env.local /root/backups-migracao/configs/ 2>/dev/null || true
cp /root/financaskvm/.env /root/backups-migracao/configs/ 2>/dev/null || true

# Verificar backups
echo "✅ Backups criados:"
ls -lh /root/backups-migracao/postgres/
ls -lh /root/backups-migracao/app/
ls -lh /root/backups-migracao/configs/
```

#### 1.2 Exportar Dados do Coolify (Se houver dados importantes)

**Opção A: Se Coolify estiver acessível**

```bash
# Conectar ao servidor do Coolify (se tiver acesso SSH)
# Exportar banco Neon
pg_dump -h ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech \
  -U neondb_owner -d neondb \
  -F c -f /tmp/coolify_neon_backup.dump

# Baixar para sua máquina local
scp root@servidor-coolify:/tmp/coolify_neon_backup.dump ./
```

**Opção B: Se Coolify não estiver acessível**

```bash
# Usar interface web do Neon
# 1. Acessar: https://console.neon.tech
# 2. Selecionar projeto
# 3. Fazer backup manual
# 4. Baixar dump
```

#### 1.3 Comparar Dados (Identificar qual banco tem dados mais recentes)

```bash
# No KVM - Ver última transação
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
psql -h 127.0.0.1 -U postgres -d postgres -c \
  "SELECT MAX(created_at) as ultima_transacao FROM transactions;"

# No Neon - Ver última transação (se acessível)
PGPASSWORD="..." \
psql -h ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech \
  -U neondb_owner -d neondb -c \
  "SELECT MAX(created_at) as ultima_transacao FROM transactions;"
```

**Decisão:** 
- Se KVM tem dados mais recentes → Usar banco do KVM ✅
- Se Neon tem dados mais recentes → Migrar dados do Neon para KVM

---

### FASE 2: INSTALAÇÃO DO HESTIACP (Via Painel Hostinger)

**Objetivo:** Instalar HestiaCP sem afetar a aplicação atual

#### 2.1 Instalar via Painel Hostinger

1. Acessar painel Hostinger
2. Selecionar servidor KVM (72.60.195.200)
3. Ir em "Aplicações" ou "Control Panel"
4. Selecionar "HestiaCP"
5. Clicar em "Instalar"
6. Aguardar instalação (30-40 minutos)

#### 2.2 Anotar Credenciais

```
URL HestiaCP: https://72.60.195.200:8083
Usuário: (fornecido pela Hostinger)
Senha: (fornecida pela Hostinger)
```

**⚠️ IMPORTANTE:** Durante a instalação:
- ✅ PM2 continua rodando
- ✅ PostgreSQL continua rodando
- ✅ Aplicação continua acessível
- ✅ Dados não são afetados

---

### FASE 3: CONFIGURAÇÃO PÓS-HESTIACP

**Objetivo:** Integrar aplicação existente com HestiaCP

#### 3.1 Configurar Nginx como Reverse Proxy

```bash
# Conectar ao servidor
ssh root@72.60.195.200

# Criar configuração Nginx
cat > /etc/nginx/conf.d/financaskvm-proxy.conf << 'NGINX_CONFIG'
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
NGINX_CONFIG

# Testar e recarregar
nginx -t && systemctl reload nginx
```

#### 3.2 Instalar SSL (Let's Encrypt)

```bash
# Instalar certificado SSL
certbot --nginx \
    --non-interactive \
    --agree-tos \
    --email chorstconsult@gmail.com \
    --domains financaskvm.72.60.195.200.sslip.io \
    --redirect

# Verificar certificado
certbot certificates
```

#### 3.3 Atualizar .env.production

```bash
# Backup do .env atual
cp /root/financaskvm/.env.production /root/financaskvm/.env.production.backup

# Atualizar para HTTPS
sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL=https://financaskvm.72.60.195.200.sslip.io|' \
  /root/financaskvm/.env.production

# Verificar
grep NEXTAUTH_URL /root/financaskvm/.env.production
```

#### 3.4 Reiniciar Aplicação

```bash
# Reiniciar PM2
pm2 restart financaskvm

# Verificar status
pm2 list
pm2 logs financaskvm --lines 20
```

---

### FASE 4: MIGRAÇÃO DE DADOS (Se necessário)

**Objetivo:** Consolidar dados do Neon no PostgreSQL local

#### 4.1 Se Neon tem dados mais recentes

```bash
# 1. Fazer backup do banco KVM atual
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f /root/backups-migracao/postgres/kvm_antes_merge.dump

# 2. Restaurar backup do Neon no KVM
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_restore -h 127.0.0.1 -U postgres -d postgres \
  --clean --if-exists \
  /tmp/coolify_neon_backup.dump

# 3. Reiniciar aplicação
pm2 restart financaskvm
```

#### 4.2 Se KVM já tem todos os dados (Cenário mais provável)

```bash
# Nada a fazer! Banco KVM já está correto e atualizado
echo "✅ Banco KVM já contém todos os dados necessários"
```

---

### FASE 5: DESATIVAÇÃO DO COOLIFY

**Objetivo:** Desativar ambiente Coolify e usar apenas KVM

#### 5.1 Redirecionar Tráfego (Se houver domínio customizado)

```bash
# Se você tem um domínio apontando para Coolify
# Atualizar DNS para apontar para KVM

# Exemplo:
# financas.seudominio.com.br
# Tipo A → 72.60.195.200
```

#### 5.2 Desativar Aplicação no Coolify

1. Acessar dashboard Coolify
2. Selecionar projeto "financaskvm"
3. Clicar em "Stop" ou "Delete"
4. Confirmar desativação

#### 5.3 Manter Backup do Neon (Temporariamente)

```bash
# NÃO deletar banco Neon imediatamente
# Manter por 30 dias como backup de segurança
# Depois de 30 dias, se tudo estiver OK, deletar
```

#### 5.4 Atualizar Documentação

```bash
# Atualizar .env para refletir nova configuração
# Remover referências ao Coolify
# Documentar que agora é apenas KVM + HestiaCP
```



---

## 🔒 CONFIGURAÇÕES DE SEGURANÇA

### Firewall (UFW)

```bash
# Configurar firewall
ufw --force reset
ufw default deny incoming
ufw default allow outgoing

# Permitir portas necessárias
ufw allow 22/tcp comment 'SSH'
ufw allow 80/tcp comment 'HTTP'
ufw allow 443/tcp comment 'HTTPS'
ufw allow 8083/tcp comment 'HestiaCP'

# Ativar
ufw --force enable

# Verificar
ufw status
```

### Backup Automático

```bash
# Configurar backup diário via HestiaCP
# Ou criar script manual:

cat > /root/backup-financaskvm.sh << 'BACKUP_SCRIPT'
#!/bin/bash
BACKUP_DIR="/root/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p "$BACKUP_DIR/postgres" "$BACKUP_DIR/app"

# Backup PostgreSQL
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f "$BACKUP_DIR/postgres/financaskvm_$DATE.dump"

# Backup aplicação
tar -czf "$BACKUP_DIR/app/financaskvm_$DATE.tar.gz" \
  -C /root/financaskvm \
  --exclude=node_modules --exclude=.next --exclude=.git .

# Remover backups antigos (>7 dias)
find "$BACKUP_DIR/postgres" -name "*.dump" -mtime +7 -delete
find "$BACKUP_DIR/app" -name "*.tar.gz" -mtime +7 -delete

echo "✅ Backup concluído: $(date)"
BACKUP_SCRIPT

chmod +x /root/backup-financaskvm.sh

# Agendar no crontab (3h da manhã)
(crontab -l 2>/dev/null | grep -v backup-financaskvm.sh; \
 echo "0 3 * * * /root/backup-financaskvm.sh >> /var/log/backup.log 2>&1") | crontab -
```

---

## 📊 CHECKLIST DE MIGRAÇÃO

### Fase 1: Preparação
- [ ] Backup PostgreSQL KVM feito
- [ ] Backup aplicação KVM feito
- [ ] Backup configs (.env) feito
- [ ] Dados do Neon exportados (se necessário)
- [ ] Comparação de dados feita

### Fase 2: Instalação HestiaCP
- [ ] HestiaCP instalado via Hostinger
- [ ] Credenciais anotadas
- [ ] Painel HestiaCP acessível
- [ ] PM2 continua rodando
- [ ] PostgreSQL continua rodando

### Fase 3: Configuração
- [ ] Nginx configurado como reverse proxy
- [ ] SSL instalado (Let's Encrypt)
- [ ] .env.production atualizado para HTTPS
- [ ] Aplicação reiniciada
- [ ] Acesso HTTPS funcionando

### Fase 4: Migração de Dados
- [ ] Dados consolidados no PostgreSQL KVM
- [ ] Testes de integridade realizados
- [ ] Backup pós-migração feito

### Fase 5: Desativação Coolify
- [ ] DNS atualizado (se aplicável)
- [ ] Aplicação Coolify desativada
- [ ] Backup Neon mantido (30 dias)
- [ ] Documentação atualizada

### Segurança
- [ ] Firewall configurado
- [ ] Backup automático configurado
- [ ] SSL renovação automática ativa
- [ ] Monitoramento configurado

---

## 🧪 TESTES PÓS-MIGRAÇÃO

### 1. Teste de Conectividade

```bash
# Testar HTTPS
curl -I https://financaskvm.72.60.195.200.sslip.io

# Deve retornar: HTTP/2 200
```

### 2. Teste de Funcionalidades

**No navegador:**
1. Acessar: `https://financaskvm.72.60.195.200.sslip.io`
2. Verificar cadeado SSL 🔒
3. Fazer login
4. Criar transação de teste
5. Criar previsão de teste
6. Adicionar veículo de teste
7. Recarregar página
8. Verificar se dados foram salvos

### 3. Teste de Integridade de Dados

```bash
# Conectar ao PostgreSQL
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
psql -h 127.0.0.1 -U postgres -d postgres

# Verificar contagem de registros
SELECT 'users' as tabela, COUNT(*) FROM users
UNION ALL
SELECT 'transactions', COUNT(*) FROM transactions
UNION ALL
SELECT 'vehicles', COUNT(*) FROM vehicles
UNION ALL
SELECT 'forecasts', COUNT(*) FROM forecasts;

# Verificar última transação
SELECT * FROM transactions ORDER BY created_at DESC LIMIT 5;

# Sair
\q
```

### 4. Teste de Backup

```bash
# Executar backup manual
/root/backup-financaskvm.sh

# Verificar se backup foi criado
ls -lh /root/backups/postgres/
ls -lh /root/backups/app/
```

### 5. Teste de Performance

```bash
# Testar tempo de resposta
time curl -s https://financaskvm.72.60.195.200.sslip.io > /dev/null

# Deve ser < 2 segundos
```

---

## 📈 MONITORAMENTO

### Logs Importantes

```bash
# Logs da aplicação
pm2 logs financaskvm

# Logs do Nginx
tail -f /var/log/nginx/financaskvm-error.log

# Logs do PostgreSQL
tail -f /var/log/postgresql/postgresql-*.log

# Logs do HestiaCP
tail -f /var/log/hestia/hestia.log

# Logs de backup
tail -f /var/log/backup.log
```

### Comandos de Status

```bash
# Status geral
pm2 list
systemctl status nginx
systemctl status postgresql
systemctl status hestia

# Uso de disco
df -h

# Uso de memória
free -h

# Processos
top -bn1 | head -20
```

---

## 🚨 PLANO DE ROLLBACK

### Se algo der errado durante a migração

#### Rollback Fase 3 (Configuração)

```bash
# Remover configuração Nginx
rm /etc/nginx/conf.d/financaskvm-proxy.conf
systemctl reload nginx

# Restaurar .env.production original
cp /root/financaskvm/.env.production.backup /root/financaskvm/.env.production

# Reiniciar aplicação
pm2 restart financaskvm

# Aplicação volta a funcionar em http://...sslip.io:3000
```

#### Rollback Fase 4 (Dados)

```bash
# Restaurar backup do banco KVM antes da migração
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_restore -h 127.0.0.1 -U postgres -d postgres \
  --clean --if-exists \
  /root/backups-migracao/postgres/kvm_antes_merge.dump

# Reiniciar aplicação
pm2 restart financaskvm
```

#### Rollback Completo (Remover HestiaCP)

```bash
# Remover HestiaCP
apt-get remove -y hestia hestia-nginx hestia-php
apt-get autoremove -y

# Restaurar aplicação original
cd /root
tar -xzf /root/backups-migracao/app/financaskvm_*.tar.gz -C /root/financaskvm

# Restaurar banco
PGPASSWORD="..." pg_restore ... /root/backups-migracao/postgres/financaskvm_pre_hestia_*.dump

# Reiniciar
pm2 restart financaskvm

# Tudo volta ao estado anterior!
```

---

## 📊 COMPARAÇÃO: Antes vs Depois

| Aspecto | ANTES | DEPOIS |
|---------|-------|--------|
| **Ambientes** | 2 (Coolify + KVM) | 1 (KVM) |
| **Bancos** | 2 (Neon + Local) | 1 (Local) |
| **URL** | http:// (sem SSL) | https:// (com SSL) |
| **Deploy** | Manual + Automático | Automático |
| **Backup** | Manual | Automático |
| **Painel** | Coolify | HestiaCP |
| **Dados** | Inconsistentes | Consistentes |
| **Custo** | Neon pago | Grátis |
| **Performance** | Latência Neon | Rápido (local) |
| **Segurança** | HTTP | HTTPS + Firewall |
| **Complexidade** | Alta | Baixa |

---

## 🎯 RESULTADO FINAL

### Arquitetura Final

```
Internet
   ↓
https://financaskvm.72.60.195.200.sslip.io (443)
   ↓
Nginx (Reverse Proxy) - Gerenciado pelo HestiaCP
   ↓
PM2 (Node.js) - Porta 3000
   ↓
PostgreSQL Local - Porta 5432 (127.0.0.1)
   ↓
Backup Automático - Diário às 3h
```

### Benefícios

✅ **Um único ambiente** - Sem confusão
✅ **Um único banco** - Dados consistentes
✅ **HTTPS automático** - Seguro
✅ **Backup automático** - Confiável
✅ **Painel de gerenciamento** - Profissional
✅ **Deploy automático** - GitHub Actions
✅ **Performance** - Banco local (rápido)
✅ **Custo zero** - Sem Neon pago
✅ **Simples de manter** - Tudo em um lugar

---

## 📞 CRONOGRAMA SUGERIDO

### Dia 1 (Hoje)
- ✅ Instalar HestiaCP via Hostinger
- ✅ Aguardar instalação (30-40 min)
- ✅ Anotar credenciais

### Dia 2 (Amanhã)
- ⏳ Fazer backups (Fase 1)
- ⏳ Configurar Nginx + SSL (Fase 3)
- ⏳ Testar HTTPS funcionando
- ⏳ Configurar backup automático

### Dia 3 (Depois de amanhã)
- ⏳ Migrar dados se necessário (Fase 4)
- ⏳ Testes completos
- ⏳ Desativar Coolify (Fase 5)

### Dia 4 (Monitoramento)
- ⏳ Monitorar logs
- ⏳ Verificar backup automático
- ⏳ Confirmar tudo funcionando

### Dia 30 (Limpeza)
- ⏳ Deletar banco Neon (se não precisar mais)
- ⏳ Remover conta Coolify
- ⏳ Documentar arquitetura final

---

## 🎉 CONCLUSÃO

Após a migração completa, você terá:

🚀 **Infraestrutura Profissional**
- Servidor único e bem gerenciado
- Painel HestiaCP para administração
- SSL automático e renovação

🔒 **Segurança Reforçada**
- HTTPS em todas as conexões
- Firewall configurado
- Backup automático diário

⚡ **Performance Otimizada**
- Banco local (sem latência)
- Nginx otimizado
- Cache configurado

💰 **Custo Zero**
- Sem Neon pago
- Sem Coolify pago
- Apenas servidor KVM

📊 **Dados Consistentes**
- Um único banco
- Sem duplicação
- Sem perda de dados

**Você está pronto para migrar! 🚀**
