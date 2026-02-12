# 🎯 GUIA COMPLETO - CORRIGIR LOGIN SEM PORTA 3000

## 📋 O que vamos fazer

1. Verificar se tudo está OK no servidor
2. Configurar Nginx e atualizar variáveis
3. Testar o login

---

## PASSO 1: Conectar ao servidor

```bash
ssh root@72.60.195.200
```

Senha: `Ch@#horst1977#@`

---

## PASSO 2: Verificar estado atual

Copie e cole este comando para fazer upload dos scripts:

```bash
cd /root/financaskvm

# Criar script de verificação
cat > verificar-antes.sh << 'SCRIPT1'
#!/bin/bash
echo "🔍 VERIFICAÇÃO PRÉ-CONFIGURAÇÃO"
echo "================================"
echo ""
echo "1️⃣ Status PM2:"
pm2 list | grep financaskvm || echo "❌ Não encontrado"
echo ""
echo "2️⃣ Porta 3000:"
netstat -tlnp | grep :3000 || echo "❌ Não está em uso"
echo ""
echo "3️⃣ NEXTAUTH_URL atual:"
grep NEXTAUTH_URL .env.production
echo ""
echo "4️⃣ Teste porta 3000:"
curl -I http://127.0.0.1:3000 2>&1 | head -3
echo ""
echo "5️⃣ Usuários no banco:"
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT email, status FROM \"User\" LIMIT 3;"
echo ""
echo "✅ Verificação concluída!"
SCRIPT1

chmod +x verificar-antes.sh
bash verificar-antes.sh
```

**Analise a saída:**
- ✅ Se tudo estiver OK, continue para o Passo 3
- ❌ Se algo estiver errado, me avise

---

## PASSO 3: Aplicar configuração

Execute este comando único:

```bash
cd /root/financaskvm

# Backup do .env atual
cp .env.production .env.production.backup.$(date +%s)

# Configurar Nginx
cat > /etc/nginx/conf.d/financaskvm.conf << 'EOF'
server {
    listen 80;
    server_name 72.60.195.200;
    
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
EOF

# Testar e aplicar Nginx
nginx -t && systemctl reload nginx

# Atualizar .env.production
sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL=http://72.60.195.200|' .env.production

# Verificar mudança
echo "Nova configuração:"
grep NEXTAUTH_URL .env.production

# Reiniciar aplicação
pm2 restart financaskvm

# Aguardar inicialização
sleep 5

echo ""
echo "✅ CONFIGURAÇÃO APLICADA!"
echo ""
```

---

## PASSO 4: Testar o login

Execute este script de teste:

```bash
cd /root/financaskvm

cat > testar-login.sh << 'SCRIPT2'
#!/bin/bash
echo "🧪 TESTANDO LOGIN"
echo "================="
echo ""
echo "1️⃣ Teste página inicial:"
curl -I http://127.0.0.1 2>&1 | head -3
echo ""
echo "2️⃣ Teste página de login:"
curl -I http://127.0.0.1/auth/signin 2>&1 | head -3
echo ""
echo "3️⃣ Teste API auth:"
curl -I http://127.0.0.1/api/auth/csrf 2>&1 | head -3
echo ""
echo "4️⃣ Logs recentes:"
pm2 logs financaskvm --lines 15 --nostream
echo ""
echo "✅ Teste concluído!"
SCRIPT2

chmod +x testar-login.sh
bash testar-login.sh
```

---

## PASSO 5: Testar no navegador

Abra o navegador e acesse:

```
http://72.60.195.200
```

**Credenciais:**
- Email: `admin@financaszen.com`
- Senha: `Admin@123`

---

## ✅ Checklist de Sucesso

- [ ] Página inicial carrega
- [ ] Página de login aparece
- [ ] Consegue digitar email e senha
- [ ] Ao clicar em "Entrar", não dá erro
- [ ] Redireciona para o dashboard

---

## 🆘 Se der erro

### Erro: "Página não carrega"

```bash
# Verificar Nginx
systemctl status nginx
nginx -t

# Ver logs do Nginx
tail -f /var/log/nginx/financaskvm-error.log
```

### Erro: "Login não funciona"

```bash
# Ver logs da aplicação
pm2 logs financaskvm --lines 50

# Verificar .env
grep NEXTAUTH_URL /root/financaskvm/.env.production

# Verificar usuário no banco
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT email, status FROM \"User\" WHERE email='admin@financaszen.com';"
```

### Erro: "Usuário não existe"

```bash
cd /root/financaskvm
npm run seed
pm2 restart financaskvm
```

---

## 📝 Resumo

Este guia vai:
1. ✅ Configurar Nginx para proxy reverso (porta 80 → 3000)
2. ✅ Atualizar `NEXTAUTH_URL` para remover a porta
3. ✅ Reiniciar a aplicação
4. ✅ Testar o login

Depois disso, você acessa `http://72.60.195.200` sem precisar da porta `:3000`!
