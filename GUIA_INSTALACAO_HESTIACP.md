# 📖 GUIA DE INSTALAÇÃO: HestiaCP + Financas Zen

## Data: 11 de Fevereiro de 2026
## Status: Pronto para usar

---

## 🚀 COMO USAR O SCRIPT

### Pré-requisitos

- ✅ Servidor Ubuntu 20.04 ou 22.04
- ✅ Acesso SSH como root
- ✅ Aplicação PM2 (financaskvm) rodando
- ✅ Mínimo 2GB de RAM
- ✅ Mínimo 5GB de espaço em disco

### Passo 1: Baixar o Script

```bash
# Conectar ao servidor
ssh root@72.60.195.200

# Baixar script
curl -O https://raw.githubusercontent.com/Chorst09/financaskvm/main/install-hestiacp-financaskvm.sh

# Ou copiar manualmente
# (o arquivo está em: install-hestiacp-financaskvm.sh)
```

### Passo 2: Executar o Script

```bash
# Dar permissão de execução
chmod +x install-hestiacp-financaskvm.sh

# Executar
bash install-hestiacp-financaskvm.sh
```

### Passo 3: Acompanhar a Instalação

O script irá:

1. **Verificar pré-requisitos** (1 min)
   - Validar SO
   - Verificar espaço em disco
   - Verificar memória
   - Verificar aplicação PM2

2. **Atualizar sistema** (5 min)
   - apt-get update
   - apt-get upgrade
   - Instalar dependências

3. **Instalar HestiaCP** (10-15 min)
   - Download do instalador
   - Instalação completa
   - Configuração inicial

4. **Configurar Nginx** (2 min)
   - Criar reverse proxy
   - Apontar para localhost:3000
   - Testar configuração

5. **Instalar SSL** (3 min)
   - Instalar Certbot
   - Gerar certificado Let's Encrypt
   - Configurar renovação automática

6. **Configurar Backup** (1 min)
   - Criar script de backup
   - Agendar cron job (3h da manhã)
   - Testar backup

7. **Configurar Firewall** (2 min)
   - Instalar UFW
   - Configurar regras
   - Ativar firewall

8. **Testar Conectividade** (1 min)
   - Testar health check
   - Testar HTTPS
   - Exibir resumo

**Total: ~30-40 minutos**

---

## ✅ APÓS A INSTALAÇÃO

### Acessar o Painel HestiaCP

```
URL: https://IP_DO_SERVIDOR:8083
Usuário: admin
Senha: (verifique em /root/.hestia_admin_password)
```

### Acessar a Aplicação

```
URL: https://financaskvm.72.60.195.200.sslip.io
```

### Verificar Status

```bash
# Verificar HestiaCP
systemctl status hestia

# Verificar Nginx
systemctl status nginx

# Verificar PM2
pm2 list

# Verificar SSL
certbot certificates

# Verificar Firewall
ufw status
```

---

## 🔧 COMANDOS ÚTEIS

### Backup

```bash
# Fazer backup manual
/root/backup-financaskvm.sh

# Ver backups
ls -lh /root/backups/postgres/
ls -lh /root/backups/app/

# Ver logs de backup
tail -f /var/log/backup-financaskvm.log
```

### SSL

```bash
# Verificar certificado
certbot certificates

# Renovar certificado manualmente
certbot renew

# Testar renovação automática
certbot renew --dry-run
```

### Nginx

```bash
# Testar configuração
nginx -t

# Recarregar Nginx
systemctl reload nginx

# Ver logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### Firewall

```bash
# Ver status
ufw status

# Adicionar regra
ufw allow 8080/tcp

# Remover regra
ufw delete allow 8080/tcp
```

### PM2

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

---

## 🐛 TROUBLESHOOTING

### Problema: "Permission denied" ao executar script

**Solução:**
```bash
chmod +x install-hestiacp-financaskvm.sh
```

### Problema: "Este script deve ser executado como root"

**Solução:**
```bash
sudo bash install-hestiacp-financaskvm.sh
# ou
su - root
bash install-hestiacp-financaskvm.sh
```

### Problema: HestiaCP não inicia

**Solução:**
```bash
# Verificar status
systemctl status hestia

# Ver logs
journalctl -u hestia -n 50

# Reiniciar
systemctl restart hestia
```

### Problema: SSL não funciona

**Solução:**
```bash
# Verificar certificado
certbot certificates

# Renovar certificado
certbot renew --force-renewal

# Verificar Nginx
nginx -t
systemctl reload nginx
```

### Problema: Aplicação não responde

**Solução:**
```bash
# Verificar PM2
pm2 list

# Ver logs
pm2 logs financaskvm

# Reiniciar
pm2 restart financaskvm

# Verificar porta 3000
netstat -tulpn | grep 3000
```

### Problema: Firewall bloqueando acesso

**Solução:**
```bash
# Ver regras
ufw status

# Permitir porta
ufw allow 443/tcp
ufw allow 80/tcp

# Recarregar
ufw reload
```

---

## 📊 VERIFICAÇÃO PÓS-INSTALAÇÃO

### Checklist

- [ ] HestiaCP está rodando: `systemctl status hestia`
- [ ] Nginx está rodando: `systemctl status nginx`
- [ ] PM2 está rodando: `pm2 list`
- [ ] SSL está válido: `certbot certificates`
- [ ] Firewall está ativo: `ufw status`
- [ ] Backup está agendado: `crontab -l`
- [ ] Aplicação responde: `curl https://financaskvm.72.60.195.200.sslip.io`
- [ ] Health check passa: `curl https://financaskvm.72.60.195.200.sslip.io/api/health`

### Testes Funcionais

1. **Acessar aplicação**
   - Abrir https://financaskvm.72.60.195.200.sslip.io
   - Verificar cadeado verde (SSL válido)
   - Fazer login

2. **Testar funcionalidades**
   - Criar transação
   - Criar previsão
   - Fazer backup
   - Restaurar backup

3. **Verificar painel HestiaCP**
   - Acessar https://IP:8083
   - Fazer login
   - Verificar domínio
   - Verificar SSL
   - Verificar backups

---

## 📞 SUPORTE

### Logs Importantes

```bash
# HestiaCP
/var/log/hestia/hestia.log

# Nginx
/var/log/nginx/access.log
/var/log/nginx/error.log

# PM2
pm2 logs financaskvm

# Backup
/var/log/backup-financaskvm.log

# Certbot
/var/log/letsencrypt/letsencrypt.log
```

### Contatos

- HestiaCP: https://hestiacp.com
- Let's Encrypt: https://letsencrypt.org
- Nginx: https://nginx.org

---

## 🎯 PRÓXIMOS PASSOS

1. ✅ Executar script de instalação
2. ✅ Acessar painel HestiaCP
3. ✅ Acessar aplicação via HTTPS
4. ✅ Testar funcionalidades
5. ✅ Verificar backup automático
6. ✅ Desativar Coolify (opcional)

---

## 📝 NOTAS IMPORTANTES

- ⚠️ O script faz backup do .env.production antes de modificar
- ⚠️ Backup automático é agendado para 3h da manhã
- ⚠️ Certificado SSL é renovado automaticamente
- ⚠️ Firewall bloqueia todas as portas exceto 22, 80, 443, 8083
- ⚠️ Senha do admin HestiaCP é salva em /root/.hestia_admin_password

---

## ✨ RESULTADO FINAL

Após a instalação, você terá:

✅ **HestiaCP** - Painel visual para gerenciar servidor
✅ **SSL/HTTPS** - Certificado Let's Encrypt automático
✅ **Backup Automático** - Diário às 3h da manhã
✅ **Firewall** - Protegendo seu servidor
✅ **Nginx** - Reverse proxy para sua aplicação
✅ **PM2** - Aplicação rodando continuamente
✅ **PostgreSQL** - Banco de dados local

**Seu servidor está pronto para produção! 🚀**

