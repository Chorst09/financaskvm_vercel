# 🚀 COMECE AQUI: Instalação do HestiaCP

## Data: 11 de Fevereiro de 2026
## Status: PRONTO PARA INSTALAR

---

## ⚡ COMANDOS RÁPIDOS (Copie e Cole)

### Passo 1: Conectar ao Servidor

```bash
ssh root@72.60.195.200
```

### Passo 2: Fazer Backup Preventivo

```bash
# Criar diretório de backups se não existir
mkdir -p /root/backups/postgres
mkdir -p /root/backups/app

# Fazer backup do banco
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
pg_dump -h 127.0.0.1 -U postgres -d postgres \
  -F c -f "/root/backups/postgres/financaskvm_$(date +%Y%m%d_%H%M%S).dump"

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
echo "✅ Backups criados:"
ls -lh /root/backups/postgres/ | tail -1
ls -lh /root/financaskvm/.env.production.backup*
ls -lh /root/financaskvm-backup-pre-hestia.tar.gz
```

### Passo 3: Baixar Script de Instalação

```bash
# Opção A: Baixar do GitHub
curl -O https://raw.githubusercontent.com/Chorst09/financaskvm/main/install-hestiacp-financaskvm.sh

# Opção B: Se não conseguir, criar manualmente
# (copie o conteúdo de install-hestiacp-financaskvm.sh)
```

### Passo 4: Executar Instalação

```bash
# Dar permissão
chmod +x install-hestiacp-financaskvm.sh

# Executar (vai levar 30-40 minutos)
bash install-hestiacp-financaskvm.sh
```

### Passo 5: Verificar Instalação

```bash
# Baixar script de verificação
curl -O https://raw.githubusercontent.com/Chorst09/financaskvm/main/verify-hestiacp-installation.sh

# Dar permissão
chmod +x verify-hestiacp-installation.sh

# Executar verificação
bash verify-hestiacp-installation.sh
```

---

## 📊 O QUE ESPERAR

### Durante a Instalação (30-40 minutos)

```
🔍 Verificando pré-requisitos...
✅ Verificação concluída

📦 Atualizando sistema...
✅ Sistema atualizado

🚀 Instalando HestiaCP...
✅ HestiaCP instalado (10-15 min)

⚙️ Configurando Nginx...
✅ Nginx configurado

🔒 Instalando SSL...
✅ SSL instalado (2-3 min)

💾 Configurando backup...
✅ Backup configurado

🔥 Configurando firewall...
✅ Firewall configurado

🧪 Testando conectividade...
✅ Tudo funcionando!
```

### Após a Instalação

```
📊 INFORMAÇÕES DE ACESSO:

🌐 Aplicação:
   URL: https://financaskvm.72.60.195.200.sslip.io

🖥️  Painel HestiaCP:
   URL: https://IP_DO_SERVIDOR:8083
   Usuário: admin
   Senha: (verifique em /root/.hestia_admin_password)

💾 Backup:
   Diretório: /root/backups
   Agendado: 3h da manhã (diariamente)

🔒 SSL:
   Certificado: Let's Encrypt
   Renovação: Automática
```

---

## ⚠️ IMPORTANTE

### Antes de Executar

- [ ] Você está conectado como root: `whoami` (deve retornar "root")
- [ ] PM2 está rodando: `pm2 list` (deve mostrar "financaskvm online")
- [ ] PostgreSQL está rodando: `systemctl status postgresql` (deve estar "active")
- [ ] Você fez backup: `ls -lh /root/backups/postgres/` (deve ter arquivo .dump)

### Durante a Instalação

- ✅ NÃO desligar o servidor
- ✅ NÃO interromper o script (Ctrl+C)
- ✅ Deixar completar (30-40 minutos)
- ✅ Aplicação continua rodando normalmente
- ✅ Usuários podem acessar durante instalação

### Após a Instalação

- [ ] Executar script de verificação
- [ ] Acessar https://financaskvm.72.60.195.200.sslip.io
- [ ] Fazer login
- [ ] Criar transação de teste
- [ ] Verificar se dados foram salvos

---

## 🆘 SE ALGO DER ERRADO

### Erro: "Permission denied"

```bash
chmod +x install-hestiacp-financaskvm.sh
bash install-hestiacp-financaskvm.sh
```

### Erro: "Este script deve ser executado como root"

```bash
# Verificar se é root
whoami

# Se não for, fazer login como root
su - root
bash install-hestiacp-financaskvm.sh
```

### Erro: "HestiaCP não instalou"

```bash
# Ver logs
tail -100 /tmp/hestia-install.log

# Tentar novamente
bash install-hestiacp-financaskvm.sh
```

### Erro: "Nginx não inicia"

```bash
# Testar configuração
nginx -t

# Ver erro
systemctl status nginx

# Reiniciar
systemctl restart nginx
```

### Erro: "SSL não funciona"

```bash
# Ver certificado
certbot certificates

# Renovar
certbot renew --force-renewal

# Reiniciar Nginx
systemctl reload nginx
```

### Aplicação não responde

```bash
# Verificar PM2
pm2 list

# Ver logs
pm2 logs financaskvm

# Reiniciar
pm2 restart financaskvm
```

---

## 📞 MONITORAMENTO

### Ver Status em Tempo Real

```bash
# Abrir novo terminal e monitorar
watch -n 5 'pm2 list && echo "---" && systemctl status nginx | grep Active && echo "---" && systemctl status postgresql | grep Active'
```

### Ver Logs

```bash
# Logs da aplicação
pm2 logs financaskvm

# Logs do Nginx
tail -f /var/log/nginx/access.log

# Logs do HestiaCP
tail -f /var/log/hestia/hestia.log

# Logs do Certbot
tail -f /var/log/letsencrypt/letsencrypt.log
```

---

## ✅ CHECKLIST FINAL

### Antes de Instalar

- [ ] Conectado como root
- [ ] PM2 rodando
- [ ] PostgreSQL rodando
- [ ] Backup feito
- [ ] Script baixado
- [ ] Permissão dada ao script

### Durante a Instalação

- [ ] Não interromper
- [ ] Deixar completar
- [ ] Monitorar se desejar

### Após a Instalação

- [ ] Executar verificação
- [ ] Acessar aplicação via HTTPS
- [ ] Fazer login
- [ ] Testar funcionalidades
- [ ] Verificar painel HestiaCP
- [ ] Verificar backup automático

---

## 🎯 PRÓXIMOS PASSOS

1. **Copie os comandos acima**
2. **Cole no terminal SSH**
3. **Aguarde 30-40 minutos**
4. **Pronto! Seu servidor está seguro e profissional!**

---

## 📝 RESUMO

```
✅ Backup preventivo
✅ Instalar HestiaCP (30-40 min)
✅ Verificar instalação
✅ Testar aplicação
✅ Acessar painel HestiaCP
✅ Pronto para produção!
```

**Você está pronto! Pode começar! 🚀**

