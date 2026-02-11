# ⚡ EXECUTAR AGORA - Configuração Pós-HestiaCP

## 🎯 O HestiaCP está instalado! Agora vamos configurar tudo.

---

## 📋 COMANDOS PARA EXECUTAR

### PASSO 1: Conectar ao Servidor

```bash
ssh root@72.60.195.200
# Senha: Ch@#horst1977#@
```

---

### PASSO 2: Baixar Script de Configuração

**Opção A: Baixar do GitHub (Recomendado)**

```bash
cd /root
curl -O https://raw.githubusercontent.com/Chorst09/financaskvm/main/configurar-pos-hestiacp.sh
chmod +x configurar-pos-hestiacp.sh
```

**Opção B: Criar Manualmente**

```bash
cd /root
nano configurar-pos-hestiacp.sh
# Cole o conteúdo do arquivo configurar-pos-hestiacp.sh
# Ctrl+O para salvar, Ctrl+X para sair
chmod +x configurar-pos-hestiacp.sh
```

---

### PASSO 3: Executar Configuração (5-10 minutos)

```bash
bash configurar-pos-hestiacp.sh
```

**O script irá:**
- ✅ Fazer backup preventivo
- ✅ Configurar Nginx como reverse proxy
- ✅ Instalar SSL (Let's Encrypt)
- ✅ Atualizar .env.production para HTTPS
- ✅ Configurar backup automático (diário)
- ✅ Configurar firewall
- ✅ Reiniciar aplicação
- ✅ Verificar tudo funcionando

---

### PASSO 4: Verificar Resultado

```bash
# Testar acesso HTTPS
curl -I https://financaskvm.72.60.195.200.sslip.io

# Deve retornar: HTTP/2 200

# Ver status dos serviços
pm2 list
systemctl status nginx
systemctl status postgresql
```

---

## 🧪 TESTES NO NAVEGADOR

1. **Abra:** `https://financaskvm.72.60.195.200.sslip.io`
2. **Verifique:** Cadeado SSL 🔒 (deve estar verde)
3. **Faça login** na aplicação
4. **Crie uma transação de teste**
5. **Recarregue a página**
6. **Verifique** se a transação foi salva

---

## 🖥️ ACESSAR PAINEL HESTIACP

```
URL: https://72.60.195.200:8083
Usuário: (fornecido pela Hostinger)
Senha: (fornecida pela Hostinger)
```

**Se não tiver as credenciais:**

```bash
# Ver senha do admin
cat /usr/local/hestia/data/users/admin/user.conf | grep PASS
```

---

## 📊 INFORMAÇÕES IMPORTANTES

### URLs de Acesso

```
🌐 Aplicação: https://financaskvm.72.60.195.200.sslip.io
🖥️  HestiaCP: https://72.60.195.200:8083
```

### Diretórios

```
📁 Aplicação: /root/financaskvm/
📁 Backups: /root/backups/
📁 Backups Migração: /root/backups-migracao/
📁 Logs Nginx: /var/log/nginx/
```

### Comandos Úteis

```bash
# Ver logs da aplicação
pm2 logs financaskvm

# Ver logs do Nginx
tail -f /var/log/nginx/financaskvm-error.log

# Fazer backup manual
/root/backup-financaskvm.sh

# Ver backups
ls -lh /root/backups/postgres/
ls -lh /root/backups/app/

# Reiniciar aplicação
pm2 restart financaskvm

# Reiniciar Nginx
systemctl reload nginx

# Ver certificado SSL
certbot certificates

# Status do firewall
ufw status
```

---

## ⚠️ SE ALGO DER ERRADO

### Erro: "Permission denied"

```bash
chmod +x configurar-pos-hestiacp.sh
bash configurar-pos-hestiacp.sh
```

### Erro: "Nginx test failed"

```bash
# Ver erro específico
nginx -t

# Ver logs
tail -20 /var/log/nginx/error.log
```

### Erro: "Certbot failed"

```bash
# Verificar se porta 80 está aberta
ufw allow 80/tcp

# Tentar novamente
certbot --nginx --domains financaskvm.72.60.195.200.sslip.io
```

### Aplicação não responde

```bash
# Ver status PM2
pm2 list

# Ver logs
pm2 logs financaskvm

# Reiniciar
pm2 restart financaskvm
```

---

## ✅ CHECKLIST

Após executar o script, verifique:

- [ ] Script executou sem erros
- [ ] Nginx está rodando
- [ ] SSL está instalado
- [ ] Aplicação acessível via HTTPS
- [ ] Cadeado SSL aparece no navegador
- [ ] Login funciona
- [ ] Dados são salvos corretamente
- [ ] Backup automático configurado
- [ ] Firewall ativo

---

## 🎯 RESULTADO ESPERADO

```
✅ Aplicação: https://financaskvm.72.60.195.200.sslip.io
✅ SSL: Válido (Let's Encrypt)
✅ Backup: Automático (diário às 3h)
✅ Firewall: Ativo
✅ HestiaCP: Acessível
✅ Dados: Salvando corretamente
```

---

## 📞 PRÓXIMOS PASSOS

Após confirmar que tudo está funcionando:

1. **Testar todas as funcionalidades**
2. **Desativar Coolify** (Fase 5 da migração)
3. **Atualizar DNS** (se tiver domínio customizado)
4. **Monitorar por 24-48h**
5. **Deletar banco Neon** (após 30 dias)

---

## 🚀 EXECUTE AGORA!

```bash
ssh root@72.60.195.200
cd /root
curl -O https://raw.githubusercontent.com/Chorst09/financaskvm/main/configurar-pos-hestiacp.sh
chmod +x configurar-pos-hestiacp.sh
bash configurar-pos-hestiacp.sh
```

**Tempo estimado: 5-10 minutos**

**Boa sorte! 🎉**
