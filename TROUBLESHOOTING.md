# Guia de Troubleshooting - FinançasKVM

## 🔴 Problemas Comuns e Soluções

### 1. ChunkLoadError: Failed to load chunk

**Sintoma:** Erro no navegador: `ChunkLoadError: Failed to load chunk /_next/static/chunks/...`

**Causa:** Cache desatualizado ou build incompleto

**Solução:**

```bash
# Limpar cache Next.js
rm -rf .next

# Rebuildar
npm run build

# Reiniciar aplicação
pm2 restart financaskvm

# Se persistir, limpar cache do navegador (Ctrl+Shift+Delete)
```

---

### 2. Erro de Conexão com Banco de Dados

**Sintoma:** `Error: connect ECONNREFUSED` ou `FATAL: password authentication failed`

**Causa:** Credenciais incorretas, banco offline ou firewall bloqueando

**Solução:**

```bash
# Verificar variáveis de ambiente
echo $DATABASE_URL

# Testar conexão
psql $DATABASE_URL -c "SELECT 1"

# Se falhar, verificar credenciais
# Editar .env.production e corrigir DATABASE_URL

# Verificar se PostgreSQL está rodando
sudo systemctl status postgresql

# Se offline, iniciar
sudo systemctl start postgresql

# Verificar firewall
sudo ufw status
sudo ufw allow 5432/tcp  # Se necessário
```

---

### 3. Porta 3000 Já em Uso

**Sintoma:** `Error: listen EADDRINUSE: address already in use :::3000`

**Causa:** Outro processo usando a porta 3000

**Solução:**

```bash
# Encontrar processo usando porta 3000
lsof -i :3000

# Matar processo (substitua PID)
kill -9 [PID]

# Ou usar PM2
pm2 restart financaskvm

# Se PM2 não funcionar
pm2 kill
pm2 start ecosystem.config.js
```

---

### 4. Aplicação Não Inicia com PM2

**Sintoma:** `pm2 status` mostra "stopped" ou "errored"

**Causa:** Erro no código, variáveis de ambiente faltando ou permissões

**Solução:**

```bash
# Ver logs detalhados
pm2 logs financaskvm --lines 50

# Tentar iniciar manualmente para ver erro
npm start

# Verificar variáveis de ambiente
env | grep -E "DATABASE|NEXTAUTH|NODE"

# Verificar permissões
ls -la /root/financaskvm

# Se necessário, corrigir permissões
sudo chown -R root:root /root/financaskvm
chmod -R 755 /root/financaskvm
chmod 600 /root/financaskvm/.env.production

# Tentar iniciar novamente
pm2 start ecosystem.config.js
```

---

### 5. Erro de Migração do Banco

**Sintoma:** `Error: P3005` ou `Migration failed`

**Causa:** Schema desatualizado ou migração incompleta

**Solução:**

```bash
# Gerar Prisma Client
npx prisma generate

# Tentar migração novamente
npx prisma migrate deploy

# Se falhar, usar db push (cuidado: pode perder dados)
npx prisma db push

# Verificar status do banco
npx prisma db execute --stdin < check-schema.sql

# Se tudo falhar, resetar (CUIDADO: deleta dados)
npx prisma migrate reset
```

---

### 6. Nginx Não Funciona / 502 Bad Gateway

**Sintoma:** Erro 502 Bad Gateway ao acessar via Nginx

**Causa:** Nginx não consegue conectar ao localhost:3000

**Solução:**

```bash
# Verificar se aplicação está rodando
pm2 status

# Testar conexão local
curl http://localhost:3000

# Verificar configuração Nginx
sudo nginx -t

# Ver logs de erro
sudo tail -f /var/log/nginx/error.log

# Reiniciar Nginx
sudo systemctl restart nginx

# Verificar se porta 3000 está aberta
netstat -tlnp | grep 3000

# Se não estiver, reiniciar aplicação
pm2 restart financaskvm
```

---

### 7. SSL/TLS Certificate Error

**Sintoma:** `ERR_SSL_PROTOCOL_ERROR` ou certificado inválido

**Causa:** Certificado expirado, não configurado ou Certbot falhou

**Solução:**

```bash
# Verificar certificados
sudo certbot certificates

# Renovar certificado
sudo certbot renew

# Forçar renovação
sudo certbot renew --force-renewal

# Se Certbot não estiver instalado
sudo apt-get install certbot python3-certbot-nginx

# Configurar novo certificado
sudo certbot certonly --nginx -d seu-dominio.com

# Verificar logs
sudo tail -f /var/log/letsencrypt/letsencrypt.log
```

---

### 8. Autenticação NextAuth Não Funciona

**Sintoma:** Login falha ou sessão não persiste

**Causa:** `NEXTAUTH_SECRET` ou `NEXTAUTH_URL` incorretos

**Solução:**

```bash
# Verificar variáveis
echo $NEXTAUTH_SECRET
echo $NEXTAUTH_URL

# Gerar novo secret
openssl rand -base64 32

# Atualizar .env.production
nano .env.production

# Reiniciar aplicação
pm2 restart financaskvm

# Limpar cookies do navegador e tentar novamente
```

---

### 9. Google OAuth Não Funciona

**Sintoma:** Erro ao fazer login com Google

**Causa:** Credenciais incorretas ou URLs não autorizadas

**Solução:**

```bash
# Verificar credenciais
echo $GOOGLE_CLIENT_ID
echo $GOOGLE_CLIENT_SECRET

# Ir para Google Cloud Console
# https://console.cloud.google.com

# Verificar:
# 1. OAuth 2.0 credentials estão criadas
# 2. Authorized redirect URIs incluem:
#    - http://localhost:3003/api/auth/callback/google (dev)
#    - https://seu-dominio.com/api/auth/callback/google (prod)

# Atualizar .env.production se necessário
nano .env.production

# Reiniciar
pm2 restart financaskvm
```

---

### 10. Memória Insuficiente / Out of Memory

**Sintoma:** Aplicação trava ou PM2 mata processo

**Causa:** Vazamento de memória ou limite muito baixo

**Solução:**

```bash
# Verificar uso de memória
pm2 monit

# Ver limite configurado
grep max_memory_restart ecosystem.config.js

# Aumentar limite em ecosystem.config.js
# max_memory_restart: '2G'

# Reiniciar PM2
pm2 restart financaskvm

# Verificar se há vazamento
pm2 logs financaskvm | grep -i memory

# Se houver vazamento, investigar código
# Procurar por listeners não removidos, timers não limpos, etc.
```

---

### 11. Aplicação Lenta / Performance Ruim

**Sintoma:** Página carrega lentamente, timeouts

**Causa:** Banco lento, muitas requisições, falta de cache

**Solução:**

```bash
# Verificar performance do banco
psql $DATABASE_URL -c "SELECT * FROM pg_stat_statements ORDER BY mean_time DESC LIMIT 10;"

# Verificar índices
psql $DATABASE_URL -c "\d+ [table_name]"

# Verificar logs da aplicação
pm2 logs financaskvm

# Verificar CPU/Memória
top
htop

# Ativar cache em Nginx
# Editar /etc/nginx/sites-available/financaskvm
# Adicionar: proxy_cache_valid 200 10m;

# Otimizar Next.js
# Verificar .next/static/chunks
du -sh .next/static/chunks

# Se muito grande, revisar imports
```

---

### 12. Erro ao Fazer Deploy via GitHub Actions

**Sintoma:** Workflow falha no GitHub Actions

**Causa:** Secrets não configurados, SSH key inválida, ou erro no script

**Solução:**

```bash
# Verificar secrets no GitHub
# Settings > Secrets and variables > Actions

# Secrets necessários:
# - KVM_HOST
# - KVM_USER
# - KVM_SSH_KEY

# Testar SSH manualmente
ssh -i [chave-privada] [usuario]@[host]

# Ver logs do workflow
# GitHub > Actions > [workflow] > [run]

# Se SSH key está errada
ssh-keygen -t rsa -b 4096 -f ~/.ssh/id_rsa

# Copiar chave pública para servidor
ssh-copy-id -i ~/.ssh/id_rsa.pub [usuario]@[host]

# Atualizar secret KVM_SSH_KEY no GitHub
```

---

## 🔍 Ferramentas de Diagnóstico

### Verificação Rápida

```bash
# Status geral
pm2 status
pm2 logs financaskvm --lines 20

# Conectividade
curl http://localhost:3000
curl https://seu-dominio.com

# Banco de dados
psql $DATABASE_URL -c "SELECT 1"

# Nginx
sudo nginx -t
sudo systemctl status nginx

# Certificado SSL
sudo certbot certificates
```

### Logs Importantes

```bash
# PM2
pm2 logs financaskvm

# Nginx
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log

# PostgreSQL
sudo tail -f /var/log/postgresql/postgresql.log

# Sistema
sudo journalctl -u financaskvm -f
```

### Comandos Úteis

```bash
# Reiniciar tudo
pm2 restart financaskvm
sudo systemctl restart nginx

# Limpar cache
rm -rf .next
npm run build

# Verificar portas abertas
netstat -tlnp
lsof -i -P -n

# Verificar espaço em disco
df -h

# Verificar uso de memória
free -h
```

---

## 📞 Quando Pedir Ajuda

Se nenhuma solução acima funcionar, colete:

1. **Logs completos:**
   ```bash
   pm2 logs financaskvm > logs.txt
   sudo tail -100 /var/log/nginx/error.log >> logs.txt
   ```

2. **Informações do sistema:**
   ```bash
   uname -a
   node -v
   npm -v
   psql --version
   ```

3. **Configuração:**
   ```bash
   # NÃO compartilhe .env.production!
   # Apenas compartilhe nomes de variáveis faltando
   env | grep -E "DATABASE|NEXTAUTH|NODE" | sed 's/=.*/=***/'
   ```

4. **Descrição do problema:**
   - Quando começou?
   - O que mudou recentemente?
   - Qual é o erro exato?
   - Passos para reproduzir?

---

## 📚 Recursos Adicionais

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs)
- [PM2 Docs](https://pm2.keymetrics.io)
- [Nginx Docs](https://nginx.org/en/docs)
- [Certbot Docs](https://certbot.eff.org/docs)

---

**Última atualização:** Março 2026
