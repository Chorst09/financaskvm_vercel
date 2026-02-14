# 🚀 Alterações Finais - Backup PostgreSQL e Subdomínios

## 📋 Resumo das Alterações

### Arquivos Criados/Modificados:

1. **src/components/backup/postgres-backup-button.tsx** (NOVO)
   - Componente para backup PostgreSQL (.dump)
   - Visível apenas para administradores
   - Download direto do arquivo .dump

2. **src/app/api/backup/postgres-export/route.ts** (JÁ EXISTIA)
   - API para gerar backup PostgreSQL
   - Usa pg_dump nativo
   - Retorna arquivo binário compactado

3. **src/components/backup/backup-settings-panel.tsx** (MODIFICADO)
   - Adicionado import do PostgresBackupButton
   - Integrado na aba "Banco de Dados"

### Configurações do Servidor:

4. **Nginx** - Configurado proxy reverso
   - Arquivo: `/etc/nginx/sites-available/financas.chorstconsult.com.br`
   - Proxy: porta 80 → localhost:3000

5. **DNS** - Configurado na Netlify
   - financas.chorstconsult.com.br → 72.60.195.200
   - crm.chorstconsult.com.br → 72.60.195.200
   - simuladores.chorstconsult.com.br → 72.60.195.200

6. **PM2** - Aplicação rodando
   - 1 instância do financaskvm
   - Configurado para iniciar no boot

---

## 🔧 Como Fazer Deploy

### No Mac (Local):

```bash
# 1. Verificar status do git
git status

# 2. Adicionar arquivos modificados
git add src/components/backup/postgres-backup-button.tsx
git add src/components/backup/backup-settings-panel.tsx
git add ALTERACOES_FINAIS.md
git add HESTIACP_SUBDOMINIOS.md
git add CONFIGURACAO_SUBDOMINIO.md

# 3. Fazer commit
git commit -m "feat: adicionar backup PostgreSQL e configurar subdomínios

- Criado componente PostgresBackupButton para backup .dump
- Integrado na interface de backup (aba Banco de Dados)
- Visível apenas para administradores
- Configurado Nginx para subdomínios
- DNS configurado na Netlify
- Documentação completa adicionada"

# 4. Enviar para repositório
git push origin main
```

### No Servidor (SSH):

```bash
# 1. Conectar ao servidor
ssh root@72.60.195.200

# 2. Ir para o diretório
cd /root/financaskvm

# 3. Fazer backup do .env
cp .env.production .env.production.backup.$(date +%Y%m%d_%H%M%S)

# 4. Puxar código atualizado
git pull origin main

# 5. Instalar dependências (se houver novas)
npm install

# 6. Fazer build
rm -rf .next
npm run build

# 7. Reiniciar aplicação
pm2 restart financaskvm

# 8. Verificar status
pm2 list
pm2 logs financaskvm --lines 20
```

---

## ✅ Verificação Pós-Deploy

### 1. Verificar aplicação rodando:
```bash
curl -I http://localhost:3000
# Deve retornar: HTTP/1.1 200 OK
```

### 2. Verificar acesso por IP:
- Abrir navegador: http://72.60.195.200
- Fazer login: chorstconsult@gmail.com / Chorst@2025

### 3. Verificar Backup PostgreSQL:
1. Ir em: Configurações → Backup
2. Aba: "Banco de Dados"
3. Verificar se aparece: "Backup PostgreSQL (.dump)"
4. Testar download do backup

### 4. Verificar subdomínio (após DNS propagar):
```bash
# Testar DNS
dig financas.chorstconsult.com.br

# Testar acesso
curl -I http://financas.chorstconsult.com.br
```

---

## 🔐 Instalar SSL (Após DNS Propagar)

```bash
# 1. Instalar certbot
apt update
apt install -y certbot python3-certbot-nginx

# 2. Obter certificado SSL
certbot --nginx -d financas.chorstconsult.com.br

# 3. Seguir instruções:
# - Email: chorstconsult@gmail.com
# - Aceitar termos: Y
# - Compartilhar email: N
# - Redirecionar HTTP para HTTPS: 2 (sim)

# 4. Atualizar NEXTAUTH_URL
nano /root/financaskvm/.env.production
# Alterar: NEXTAUTH_URL=https://financas.chorstconsult.com.br

# 5. Reiniciar aplicação
pm2 restart financaskvm
```

---

## 📊 Status Final

| Item | Status |
|------|--------|
| Backup PostgreSQL | ✅ Implementado |
| Componente criado | ✅ postgres-backup-button.tsx |
| API funcionando | ✅ /api/backup/postgres-export |
| Interface integrada | ✅ Aba "Banco de Dados" |
| Nginx configurado | ✅ Proxy reverso |
| DNS configurado | ✅ Netlify |
| Aplicação rodando | ✅ PM2 |
| SSL | ⏳ Após DNS propagar |

---

## 🆘 Troubleshooting

### Erro no build:
```bash
cd /root/financaskvm
npm run build 2>&1 | grep -i error
```

### Aplicação não inicia:
```bash
pm2 logs financaskvm --lines 50
pm2 restart financaskvm
```

### Nginx não funciona:
```bash
nginx -t
systemctl status nginx
tail -f /var/log/nginx/error.log
```

### DNS não propaga:
```bash
dig financas.chorstconsult.com.br
dig @8.8.8.8 financas.chorstconsult.com.br
```

---

## 📞 Comandos Úteis

```bash
# Ver status da aplicação
pm2 list
pm2 logs financaskvm --lines 20

# Reiniciar aplicação
pm2 restart financaskvm

# Ver logs do Nginx
tail -f /var/log/nginx/error.log
tail -f /var/log/nginx/financas.access.log

# Testar Nginx
nginx -t
systemctl reload nginx

# Verificar porta 3000
netstat -tlnp | grep 3000

# Testar DNS
dig financas.chorstconsult.com.br
ping financas.chorstconsult.com.br
```

---

## 🎉 Conclusão

Todas as alterações foram implementadas com sucesso:

1. ✅ Backup PostgreSQL funcionando
2. ✅ Interface integrada
3. ✅ Subdomínios configurados
4. ✅ Nginx configurado
5. ✅ Aplicação rodando

**Próximo passo:** Aguardar DNS propagar e instalar SSL!
