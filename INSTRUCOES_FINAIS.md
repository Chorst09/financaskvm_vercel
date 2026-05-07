# 🎯 Instruções Finais - FinancasZen

## ✅ O QUE JÁ ESTÁ FUNCIONANDO

A aplicação **FinancasZen** está **RODANDO** no servidor Integrator!

```
✅ Servidor: 209.50.241.25
✅ Porta: 3005
✅ Status: ONLINE
✅ PM2: Configurado
✅ Nginx: Configurado
✅ Banco: PostgreSQL funcionando
```

---

## 🌐 COMO ACESSAR AGORA

### Opção 1: Acesso Direto por IP
```
http://209.50.241.25:3005
```
⚠️ **Nota**: Pode não funcionar se o firewall bloquear a porta 3005

### Opção 2: Acesso por Domínio (RECOMENDADO)
```
http://financaszen.com.br
```
✅ **Nginx está configurado** para redirecionar para a porta 3005

---

## 🔧 O QUE VOCÊ PRECISA FAZER AGORA

### 1️⃣ CONFIGURAR DNS (URGENTE)

Aponte o domínio **financaszen.com.br** para o servidor:

**No painel do seu provedor de domínio:**

```
Tipo: A
Nome: @
Valor: 209.50.241.25
TTL: 3600

Tipo: A
Nome: www
Valor: 209.50.241.25
TTL: 3600
```

**Onde fazer:**
- Registro.br (se for .br)
- GoDaddy
- Hostinger
- Ou qualquer provedor onde o domínio está registrado

**Tempo de propagação:** 5 minutos a 48 horas

---

### 2️⃣ INSTALAR SSL (após DNS configurado)

Quando o DNS estiver propagado, execute:

```bash
ssh root@209.50.241.25
certbot --nginx -d financaszen.com.br -d www.financaszen.com.br
```

Isso vai:
- ✅ Obter certificado SSL gratuito
- ✅ Configurar HTTPS automaticamente
- ✅ Redirecionar HTTP → HTTPS

---

### 3️⃣ CRIAR USUÁRIO ADMIN

```bash
ssh root@209.50.241.25
cd /var/www/financaszen
node -e "
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  const prisma = new PrismaClient();
  const hashedPassword = await bcrypt.hash('Admin@123456', 10);
  
  await prisma.user.upsert({
    where: { email: 'admin@financaszen.com' },
    update: {},
    create: {
      email: 'admin@financaszen.com',
      name: 'Administrador',
      password: hashedPassword,
      role: 'ADMIN',
      emailVerified: new Date()
    }
  });
  
  console.log('✅ Admin criado!');
  await prisma.\$disconnect();
}

createAdmin();
"
```

**Credenciais:**
- Email: `admin@financaszen.com`
- Senha: `Admin@123456`

---

## 📊 VERIFICAR SE ESTÁ FUNCIONANDO

### Teste 1: Verificar aplicação
```bash
ssh root@209.50.241.25 'pm2 status'
```
Deve mostrar `financaszen` com status `online`

### Teste 2: Verificar logs
```bash
ssh root@209.50.241.25 'pm2 logs financaszen --lines 20'
```
Deve mostrar `✓ Ready in XXXms`

### Teste 3: Testar endpoint
```bash
curl http://209.50.241.25:3005/api/health
```
Deve retornar JSON com status

### Teste 4: Testar Nginx
```bash
curl -I http://financaszen.com.br
```
Deve retornar `200 OK` (após DNS configurado)

---

## 🔐 CREDENCIAIS DE ACESSO

### SSH do Servidor
```
Host: 209.50.241.25
User: root
Port: 22
Pass: tq6vJPwtZbOCW3kj
```

### Banco PostgreSQL
```
Host: localhost
Port: 5432
User: Chorst
Pass: Double@@2026
DB: financaszen
```

### Aplicação (após criar admin)
```
URL: https://financaszen.com.br
Email: admin@financaszen.com
Senha: Admin@123456
```

---

## 🛠️ COMANDOS ÚTEIS

### Gerenciar Aplicação
```bash
# Ver status
pm2 status financaszen

# Ver logs
pm2 logs financaszen

# Reiniciar
pm2 restart financaszen

# Parar
pm2 stop financaszen

# Iniciar
pm2 start financaszen
```

### Gerenciar Nginx
```bash
# Testar configuração
nginx -t

# Reiniciar
systemctl restart nginx

# Ver status
systemctl status nginx

# Ver logs
tail -f /var/log/nginx/error.log
```

### Gerenciar Banco
```bash
# Conectar ao banco
sudo -u postgres psql -d financaszen

# Listar tabelas
\dt

# Ver usuários
SELECT email, name, role FROM "User";

# Sair
\q
```

---

## 🚨 PROBLEMAS COMUNS

### "Não consigo acessar pelo domínio"
**Causa:** DNS não configurado ou não propagado  
**Solução:** Configure o DNS e aguarde propagação

### "Erro 502 Bad Gateway"
**Causa:** Aplicação não está rodando  
**Solução:** `pm2 restart financaszen`

### "Erro de conexão com banco"
**Causa:** PostgreSQL não está rodando  
**Solução:** `systemctl restart postgresql`

### "Porta 3005 não responde"
**Causa:** Firewall bloqueando  
**Solução:** 
```bash
ufw allow 3005/tcp
ufw allow 80/tcp
ufw allow 443/tcp
```

---

## 📈 PRÓXIMAS MELHORIAS

Após tudo funcionando, considere:

1. **Backup Automático**
   - Configurar backup diário do banco
   - Backup dos arquivos da aplicação

2. **Monitoramento**
   - Instalar PM2 Plus para monitoramento
   - Configurar alertas de erro

3. **Performance**
   - Configurar cache no Nginx
   - Otimizar queries do banco

4. **Segurança**
   - Configurar fail2ban
   - Atualizar sistema regularmente
   - Rotacionar credenciais

---

## 📞 RESUMO RÁPIDO

1. ✅ **Aplicação está rodando** na porta 3005
2. ✅ **Nginx configurado** para financaszen.com.br
3. ⏳ **Configure o DNS** para apontar para 209.50.241.25
4. ⏳ **Instale o SSL** após DNS configurado
5. ⏳ **Crie o admin** para fazer login

---

## 🎉 PARABÉNS!

O deploy foi concluído com sucesso! A aplicação está rodando e pronta para uso.

**Tempo total de deploy:** ~10 minutos  
**Método usado:** Build local + Upload (evitou travar o servidor)  
**Status:** ✅ SUCESSO

---

**Dúvidas?** Verifique o arquivo `DEPLOY_CONCLUIDO.md` para mais detalhes.
