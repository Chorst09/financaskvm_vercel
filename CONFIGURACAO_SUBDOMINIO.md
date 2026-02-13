# 🌐 Configuração do Subdomínio financas.chorstconsult.com.br

## 📋 Resumo

Este documento explica como configurar o subdomínio `financas.chorstconsult.com.br` para apontar para a aplicação Finanças Zen rodando no servidor KVM.

---

## 🎯 Objetivo

- **Servidor**: 72.60.195.200
- **Aplicação**: localhost:3000 (gerenciada por PM2)
- **Subdomínio**: financas.chorstconsult.com.br
- **SSL**: Será configurado após DNS propagar

---

## 🚀 Passo a Passo

### 1️⃣ Executar Script de Configuração

```bash
# Conectar ao servidor
ssh root@72.60.195.200

# Copiar e executar o script
cd /root/financaskvm
chmod +x configurar-subdominio-e-backup.sh
./configurar-subdominio-e-backup.sh
```

**O que o script faz:**
- ✅ Adiciona arquivo `postgres-backup-button.tsx` que estava faltando
- ✅ Cria configuração do Nginx para o subdomínio
- ✅ Configura proxy reverso (porta 80 → 3000)
- ✅ Faz rebuild da aplicação
- ✅ Reinicia a aplicação

---

### 2️⃣ Configurar DNS na KingHost

**Acesse o painel da KingHost e configure:**

| Campo | Valor |
|-------|-------|
| Tipo | A |
| Nome | financas |
| Destino/Valor | 72.60.195.200 |
| TTL | 3600 (1 hora) |

**Onde configurar:**
1. Acesse: https://painel.kinghost.com.br
2. Vá em: Domínios → chorstconsult.com.br → DNS
3. Clique em "Adicionar Registro"
4. Preencha os campos acima
5. Salve

---

### 3️⃣ Aguardar Propagação DNS

**Tempo estimado:** 5 a 30 minutos

**Como testar:**

```bash
# No Mac ou no servidor
ping financas.chorstconsult.com.br

# Deve retornar: 72.60.195.200
```

**Ferramentas online:**
- https://dnschecker.org
- https://www.whatsmydns.net

---

### 4️⃣ Instalar Certificado SSL

**Após o DNS propagar, execute no servidor:**

```bash
# Conectar ao servidor
ssh root@72.60.195.200

# Instalar certbot (se não tiver)
apt update
apt install -y certbot python3-certbot-nginx

# Obter certificado SSL
certbot --nginx -d financas.chorstconsult.com.br

# Seguir as instruções:
# - Email: chorstconsult@gmail.com
# - Aceitar termos: Y
# - Compartilhar email: N
# - Redirecionar HTTP para HTTPS: 2 (sim)
```

**O certbot vai:**
- ✅ Obter certificado SSL gratuito
- ✅ Configurar HTTPS automaticamente
- ✅ Configurar renovação automática

---

### 5️⃣ Atualizar NEXTAUTH_URL

**Após SSL instalado:**

```bash
# Editar .env.production
nano /root/financaskvm/.env.production

# Alterar linha:
NEXTAUTH_URL=https://financas.chorstconsult.com.br

# Salvar: Ctrl+O, Enter, Ctrl+X

# Reiniciar aplicação
pm2 restart financaskvm
```

---

## ✅ Verificação Final

### Testar Acesso

1. **HTTP**: http://financas.chorstconsult.com.br
   - Deve redirecionar para HTTPS (após SSL)

2. **HTTPS**: https://financas.chorstconsult.com.br
   - Deve carregar a aplicação
   - Cadeado verde no navegador

3. **Login**: 
   - Email: chorstconsult@gmail.com
   - Senha: Chorst@2025

4. **Backup PostgreSQL**:
   - Ir em: Configurações → Backup
   - Aba: "Banco de Dados"
   - Deve aparecer botão "Backup PostgreSQL (.dump)"

---

## 🔧 Configuração do Nginx

**Arquivo:** `/etc/nginx/sites-available/financas.chorstconsult.com.br`

```nginx
server {
    listen 80;
    server_name financas.chorstconsult.com.br;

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

**Após SSL, o certbot adiciona automaticamente:**
- Redirecionamento HTTP → HTTPS
- Configuração SSL
- Certificados

---

## 🆘 Troubleshooting

### DNS não propaga

```bash
# Verificar configuração DNS
dig financas.chorstconsult.com.br

# Limpar cache DNS local (Mac)
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder

# Testar com DNS público
nslookup financas.chorstconsult.com.br 8.8.8.8
```

### Nginx não inicia

```bash
# Ver erros
nginx -t
systemctl status nginx

# Ver logs
tail -f /var/log/nginx/error.log
```

### Aplicação não responde

```bash
# Verificar se está rodando
pm2 list

# Ver logs
pm2 logs financaskvm --lines 50

# Reiniciar
pm2 restart financaskvm

# Verificar porta 3000
netstat -tlnp | grep 3000
```

### SSL falha

```bash
# Verificar se DNS está propagado
ping financas.chorstconsult.com.br

# Verificar portas abertas
ufw status
ufw allow 80/tcp
ufw allow 443/tcp

# Tentar novamente
certbot --nginx -d financas.chorstconsult.com.br
```

---

## 📊 Comparação de URLs

| URL | Status | Uso |
|-----|--------|-----|
| http://72.60.195.200 | ✅ Funcionando | Acesso direto por IP |
| http://financas.chorstconsult.com.br | 🔄 Após DNS | Acesso por subdomínio |
| https://financas.chorstconsult.com.br | 🔄 Após SSL | Acesso seguro (recomendado) |

---

## 🔐 Segurança

### Firewall

```bash
# Verificar regras
ufw status

# Permitir HTTP e HTTPS
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 22/tcp  # SSH

# Ativar firewall
ufw enable
```

### Renovação SSL Automática

```bash
# Testar renovação
certbot renew --dry-run

# Verificar cron (já configurado automaticamente)
systemctl status certbot.timer
```

---

## 📝 Notas Importantes

1. **DNS**: Pode levar até 48h para propagar globalmente (geralmente 5-30 min)
2. **SSL**: Só funciona após DNS propagar completamente
3. **NEXTAUTH_URL**: Deve ser atualizado após SSL para evitar erros de login
4. **Backup**: O botão PostgreSQL só aparece para usuários admin
5. **Firewall**: Certifique-se que portas 80 e 443 estão abertas

---

## ✅ Checklist

- [ ] Script executado com sucesso
- [ ] DNS configurado na KingHost
- [ ] DNS propagado (ping funciona)
- [ ] SSL instalado com certbot
- [ ] NEXTAUTH_URL atualizado
- [ ] Aplicação reiniciada
- [ ] Acesso HTTPS funcionando
- [ ] Login funcionando
- [ ] Backup PostgreSQL aparecendo

---

## 📞 Suporte

Se tiver problemas:

1. **Ver logs do Nginx**: `tail -f /var/log/nginx/error.log`
2. **Ver logs da aplicação**: `pm2 logs financaskvm`
3. **Testar DNS**: `dig financas.chorstconsult.com.br`
4. **Verificar SSL**: `certbot certificates`

---

## 🎉 Sucesso!

Após completar todos os passos:
- ✅ Subdomínio funcionando
- ✅ SSL configurado
- ✅ Backup PostgreSQL disponível
- ✅ Sistema completo e seguro

