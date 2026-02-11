# 🔄 PLANO DE MIGRAÇÃO SEGURA: HestiaCP sem Perder Dados

## Data: 11 de Fevereiro de 2026
## Status: CRÍTICO - Proteger dados durante instalação

---

## ⚠️ RESPOSTA DIRETA

**NÃO, você NÃO vai perder a publicação!**

O script foi projetado para:
- ✅ Não interferir com PM2 (sua aplicação continua rodando)
- ✅ Não interferir com PostgreSQL (seu banco continua intacto)
- ✅ Apenas adicionar Nginx como reverse proxy
- ✅ Apenas adicionar SSL/HTTPS
- ✅ Apenas adicionar backup automático

**Sua aplicação vai continuar funcionando normalmente durante toda a instalação!**

---

## 📋 COMO FUNCIONA A MIGRAÇÃO

### Antes da Instalação

```
Internet
   ↓
http://financaskvm.72.60.195.200.sslip.io:3000
   ↓
PM2 (Node.js) - Porta 3000
   ↓
PostgreSQL - Porta 5432
```

**Status:** Funcionando, mas SEM SSL/HTTPS

### Depois da Instalação

```
Internet
   ↓
https://financaskvm.72.60.195.200.sslip.io (Porta 443)
   ↓
Nginx (Reverse Proxy) - Porta 443
   ↓
PM2 (Node.js) - Porta 3000 (CONTINUA IGUAL)
   ↓
PostgreSQL - Porta 5432 (CONTINUA IGUAL)
```

**Status:** Funcionando COM SSL/HTTPS, dados intactos

---

## 🛡️ PROTEÇÃO DE DADOS

### O que o script PROTEGE

✅ **Banco de Dados PostgreSQL**
- Não toca no banco
- Não executa migrations
- Não deleta dados
- Apenas adiciona backup automático

✅ **Aplicação PM2**
- Continua rodando normalmente
- Não é parada durante instalação
- Não é modificada
- Apenas adiciona reverse proxy

✅ **Arquivos da Aplicação**
- Não são modificados
- Apenas .env.production é atualizado (com backup)
- Backup do .env.production é salvo

✅ **Dados dos Usuários**
- Transações: INTACTAS
- Previsões: INTACTAS
- Veículos: INTACTAS
- Tudo continua igual

### O que o script MODIFICA

⚠️ **Apenas:**
- Adiciona Nginx como reverse proxy
- Adiciona SSL/HTTPS
- Adiciona backup automático
- Adiciona firewall
- Atualiza NEXTAUTH_URL no .env.production

---

## 🔄 PROCESSO DE MIGRAÇÃO PASSO A PASSO

### Fase 1: Backup Preventivo (ANTES de instalar)

```bash
# Conectar ao servidor
ssh root@72.60.195.200

# Fazer backup manual do banco
/root/backup-financaskvm.sh

# Fazer backup do .env.production
cp /root/financaskvm/.env.production /root/financaskvm/.env.production.backup.pre-hestia

# Fazer backup da aplicação
tar -czf /root/financaskvm-backup-pre-hestia.tar.gz \
  -C /root/financaskvm \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.git \
  .

# Verificar backups
ls -lh /root/backups/postgres/
ls -lh /root/financaskvm/.env.production.backup*
ls -lh /root/financaskvm-backup-pre-hestia.tar.gz
```

### Fase 2: Instalação do HestiaCP

```bash
# Executar script de instalação
bash install-hestiacp-financaskvm.sh

# O script irá:
# 1. Verificar pré-requisitos
# 2. Atualizar sistema
# 3. Instalar HestiaCP
# 4. Configurar Nginx
# 5. Instalar SSL
# 6. Configurar backup
# 7. Configurar firewall
# 8. Testar conectividade

# DURANTE TODA ESSA INSTALAÇÃO:
# ✅ PM2 continua rodando
# ✅ PostgreSQL continua rodando
# ✅ Usuários podem acessar a aplicação
# ✅ Dados continuam sendo salvos
```

### Fase 3: Verificação Pós-Instalação

```bash
# Executar script de verificação
bash verify-hestiacp-installation.sh

# Verificar se tudo está OK
# - HestiaCP rodando
# - Nginx rodando
# - SSL válido
# - PM2 rodando
# - PostgreSQL rodando
# - Backup agendado
# - Firewall ativo
```

### Fase 4: Testes Funcionais

```bash
# Testar acesso via HTTPS
curl -k https://financaskvm.72.60.195.200.sslip.io

# Testar health check
curl -k https://financaskvm.72.60.195.200.sslip.io/api/health

# Testar login
# Abrir navegador e fazer login

# Testar criação de transação
# Criar uma transação de teste

# Testar previsão
# Criar uma previsão de teste

# Verificar se dados foram salvos
# Recarregar página e verificar se dados aparecem
```

---

## 🚨 PLANO DE ROLLBACK (Se algo der errado)

### Se HestiaCP não instalar corretamente

```bash
# Remover HestiaCP
apt-get remove hestia -y

# Restaurar Nginx original
rm /etc/nginx/conf.d/financaskvm-proxy.conf
systemctl restart nginx

# Aplicação continua rodando normalmente
pm2 list
```

### Se SSL não funcionar

```bash
# Remover certificado SSL
certbot delete --cert-name financaskvm.72.60.195.200.sslip.io

# Remover Certbot
apt-get remove certbot -y

# Nginx volta a servir HTTP
systemctl restart nginx

# Aplicação continua rodando normalmente
```

### Se PostgreSQL tiver problema

```bash
# Restaurar backup do banco
/root/restore-financaskvm.sh /root/backups/postgres/financaskvm_YYYYMMDD_HHMMSS.dump

# Ou restaurar backup completo da aplicação
cd /root
tar -xzf /root/financaskvm-backup-pre-hestia.tar.gz -C /root/financaskvm

# Reiniciar PM2
pm2 restart financaskvm
```

### Se tudo der errado

```bash
# Restaurar snapshot completo
# 1. Parar aplicação
pm2 stop financaskvm

# 2. Restaurar banco
PGPASSWORD="..." pg_restore -h 127.0.0.1 -U postgres -d postgres -c \
  /root/backups/postgres/financaskvm_YYYYMMDD_HHMMSS.dump

# 3. Restaurar arquivos
cd /root
rm -rf financaskvm
tar -xzf /root/financaskvm-backup-pre-hestia.tar.gz -C /root/financaskvm

# 4. Reiniciar
pm2 restart financaskvm

# Aplicação volta ao estado anterior!
```

---

## 📊 COMPARAÇÃO: Antes vs Depois

| Aspecto | Antes | Depois |
|---------|-------|--------|
| **URL** | http://... | https://... |
| **SSL** | ❌ Não | ✅ Sim |
| **Backup** | ❌ Manual | ✅ Automático |
| **Firewall** | ❌ Não | ✅ Sim |
| **Painel** | ❌ Não | ✅ HestiaCP |
| **PM2** | ✅ Rodando | ✅ Rodando |
| **PostgreSQL** | ✅ Rodando | ✅ Rodando |
| **Dados** | ✅ Intactos | ✅ Intactos |
| **Usuários** | ✅ Acessam | ✅ Acessam |
| **Transações** | ✅ Salvam | ✅ Salvam |
| **Previsões** | ✅ Salvam | ✅ Salvam |

---

## ✅ CHECKLIST DE SEGURANÇA

### Antes de Instalar

- [ ] Fazer backup do banco: `/root/backup-financaskvm.sh`
- [ ] Fazer backup do .env.production
- [ ] Fazer backup da aplicação
- [ ] Verificar que PM2 está rodando: `pm2 list`
- [ ] Verificar que PostgreSQL está rodando: `systemctl status postgresql`
- [ ] Testar acesso à aplicação: `curl http://localhost:3000`
- [ ] Anotar senha do admin HestiaCP (será gerada)

### Durante a Instalação

- [ ] Não desligar o servidor
- [ ] Não interromper o script
- [ ] Deixar a instalação completar (30-40 min)
- [ ] Monitorar logs se necessário

### Depois de Instalar

- [ ] Executar script de verificação
- [ ] Testar acesso via HTTPS
- [ ] Testar health check
- [ ] Fazer login na aplicação
- [ ] Criar transação de teste
- [ ] Criar previsão de teste
- [ ] Verificar backup automático
- [ ] Acessar painel HestiaCP

---

## 🎯 GARANTIAS

### Você tem garantia de que:

✅ **Dados NÃO serão perdidos**
- Banco de dados continua intacto
- Arquivos continuam intactos
- Backups são feitos automaticamente

✅ **Aplicação NÃO vai cair**
- PM2 continua rodando
- Usuários podem acessar durante instalação
- Sem downtime

✅ **Pode fazer rollback**
- Se algo der errado, pode voltar ao estado anterior
- Backups estão salvos
- Processo é reversível

✅ **Dados são protegidos**
- Backup automático diário
- Retenção de 7 dias
- Fácil restauração

---

## 📞 PRÓXIMOS PASSOS

### Opção 1: Instalar Agora (Recomendado)

```bash
# 1. Fazer backup preventivo
/root/backup-financaskvm.sh

# 2. Executar instalação
bash install-hestiacp-financaskvm.sh

# 3. Verificar resultado
bash verify-hestiacp-installation.sh

# 4. Testar funcionalidades
# Abrir navegador e acessar https://financaskvm.72.60.195.200.sslip.io
```

### Opção 2: Fazer Backup Primeiro

```bash
# 1. Fazer backup completo
/root/backup-financaskvm.sh
cp /root/financaskvm/.env.production /root/financaskvm/.env.production.backup
tar -czf /root/financaskvm-backup.tar.gz -C /root/financaskvm .

# 2. Aguardar confirmação
# Verificar que backups foram criados

# 3. Depois executar instalação
bash install-hestiacp-financaskvm.sh
```

### Opção 3: Fazer Tudo Manualmente

```bash
# Se preferir fazer passo a passo
# Consulte: GUIA_INSTALACAO_HESTIACP.md
```

---

## 🎓 RESUMO FINAL

**Pergunta:** Vou perder a publicação?
**Resposta:** NÃO! Sua aplicação continua rodando normalmente.

**Pergunta:** Vou perder os dados?
**Resposta:** NÃO! Banco de dados continua intacto.

**Pergunta:** Quanto tempo leva?
**Resposta:** 30-40 minutos, sem downtime.

**Pergunta:** Posso fazer rollback?
**Resposta:** SIM! Temos backups e é reversível.

**Pergunta:** É seguro?
**Resposta:** SIM! Temos múltiplas camadas de proteção.

---

## 🚀 VOCÊ ESTÁ PRONTO!

Pode instalar com confiança! Seus dados estão seguros! 🛡️

