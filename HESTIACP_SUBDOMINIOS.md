# 🌐 Configuração de Subdomínios no HestiaCP

## ✅ O que você já fez

Você adicionou os subdomínios no HestiaCP:
- ✅ financas.chorstconsult.com.br
- ✅ crm.chorstconsult.com.br  
- ✅ simuladores.chorstconsult.com.br

**Todos apontando para:** 72.60.195.200

---

## ❓ Precisa criar banco de dados novamente?

### NÃO! ❌

O banco de dados PostgreSQL já existe e está funcionando:
- **Host**: 127.0.0.1:5432
- **Database**: postgres
- **User**: postgres
- **Dados**: Todos os dados já estão lá (veículos, despesas, transações, etc.)

O HestiaCP só criou os subdomínios (configuração de DNS/Nginx). O banco continua o mesmo.

---

## 🚀 O que precisa fazer agora

### 1️⃣ Executar Script de Configuração

```bash
# Conectar ao servidor
ssh root@72.60.195.200

# Executar script
cd /root/financaskvm
chmod +x configurar-hestiacp-subdominios.sh
./configurar-hestiacp-subdominios.sh
```

**O que o script faz:**
- ✅ Adiciona arquivo `postgres-backup-button.tsx` que estava faltando
- ✅ Configura Nginx para fazer proxy reverso (porta 80 → 3000)
- ✅ Faz rebuild da aplicação
- ✅ Reinicia tudo

---

### 2️⃣ Instalar SSL no HestiaCP

#### Opção A: Via Interface Web (Mais Fácil)

1. Acesse: `https://72.60.195.200:8083`
2. Login com suas credenciais do HestiaCP
3. Vá em: **WEB** → **financas.chorstconsult.com.br**
4. Clique na aba **SSL**
5. Clique em **Let's Encrypt**
6. Marque: ☑️ **Enable automatic HTTPS redirection**
7. Clique em **Save**

Repita para os outros subdomínios se necessário.

#### Opção B: Via Linha de Comando

```bash
# Encontrar usuário do HestiaCP
HESTIA_USER=$(ls /home | head -1)

# Instalar SSL
v-add-letsencrypt-domain $HESTIA_USER financas.chorstconsult.com.br

# Para os outros subdomínios (se necessário)
v-add-letsencrypt-domain $HESTIA_USER crm.chorstconsult.com.br
v-add-letsencrypt-domain $HESTIA_USER simuladores.chorstconsult.com.br
```

---

### 3️⃣ Atualizar NEXTAUTH_URL

Após SSL instalado:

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

## 🔍 Verificar Funcionamento

### 1. Testar Subdomínio

```bash
# Testar se responde
curl -I http://financas.chorstconsult.com.br

# Deve retornar: HTTP/1.1 200 OK ou 301/302 (redirecionamento)
```

### 2. Acessar no Navegador

- URL: `http://financas.chorstconsult.com.br`
- Após SSL: `https://financas.chorstconsult.com.br`
- Login: chorstconsult@gmail.com / Chorst@2025

### 3. Verificar Backup PostgreSQL

1. Fazer login
2. Ir em: **Configurações → Backup**
3. Aba: **Banco de Dados**
4. Deve aparecer: **"Backup PostgreSQL (.dump)"**

---

## 📊 Estrutura do HestiaCP

```
/home/
└── [usuario]/
    ├── conf/
    │   └── web/
    │       ├── financas.chorstconsult.com.br/
    │       │   ├── nginx.conf          ← Configuração do Nginx
    │       │   └── nginx.ssl.conf      ← Configuração SSL (após instalar)
    │       ├── crm.chorstconsult.com.br/
    │       └── simuladores.chorstconsult.com.br/
    └── web/
        └── financas.chorstconsult.com.br/
            └── public_html/            ← Raiz do site (não usado, usamos proxy)
```

---

## 🔧 Como o Proxy Funciona

```
Usuário acessa:
https://financas.chorstconsult.com.br
         ↓
HestiaCP Nginx (porta 80/443)
         ↓
Proxy reverso para localhost:3000
         ↓
Aplicação Next.js (PM2)
         ↓
PostgreSQL (porta 5432)
```

---

## 🆘 Troubleshooting

### Subdomínio não carrega

```bash
# Verificar se Nginx está rodando
systemctl status nginx

# Ver logs do Nginx
tail -f /var/log/nginx/domains/financas.chorstconsult.com.br.error.log

# Verificar se aplicação está rodando
pm2 list
pm2 logs financaskvm --lines 20

# Verificar porta 3000
netstat -tlnp | grep 3000
```

### SSL não instala

```bash
# Verificar DNS
dig financas.chorstconsult.com.br

# Verificar portas abertas
ufw status
ufw allow 80/tcp
ufw allow 443/tcp

# Ver logs do HestiaCP
tail -f /var/log/hestia/system.log
```

### Backup PostgreSQL não aparece

```bash
# Verificar se arquivo existe
ls -la /root/financaskvm/src/components/backup/postgres-backup-button.tsx

# Verificar build
cd /root/financaskvm
npm run build

# Ver logs
pm2 logs financaskvm --lines 50 | grep -i error
```

---

## 📋 Comandos Úteis do HestiaCP

```bash
# Listar domínios
v-list-web-domains [usuario]

# Ver configuração de domínio
v-list-web-domain [usuario] financas.chorstconsult.com.br

# Listar certificados SSL
v-list-letsencrypt-domain [usuario] financas.chorstconsult.com.br

# Renovar SSL manualmente
v-update-letsencrypt-ssl

# Reiniciar Nginx
systemctl restart nginx
```

---

## ✅ Checklist Final

- [ ] Script executado com sucesso
- [ ] Nginx configurado para proxy reverso
- [ ] Aplicação rebuilded e reiniciada
- [ ] Subdomínio acessível (http)
- [ ] SSL instalado via HestiaCP
- [ ] HTTPS funcionando
- [ ] NEXTAUTH_URL atualizado
- [ ] Login funcionando
- [ ] Backup PostgreSQL aparecendo

---

## 🎉 Resultado Final

Após completar todos os passos:

| Item | Status |
|------|--------|
| Subdomínios criados | ✅ Feito no HestiaCP |
| Banco de dados | ✅ Já existe (não precisa criar) |
| Nginx proxy | ✅ Configurado pelo script |
| SSL | 🔄 Instalar no HestiaCP |
| Backup PostgreSQL | ✅ Funcionando após script |

---

## 💡 Dicas

1. **Use o HestiaCP para gerenciar SSL** - É mais fácil que certbot manual
2. **Não precisa criar banco novo** - O PostgreSQL já está configurado
3. **Um banco serve todos os subdomínios** - Todos apontam para a mesma aplicação
4. **Backup automático** - Já configurado em `/root/backup-financaskvm.sh`

---

## 📞 Suporte

Se precisar de ajuda:
1. Ver logs: `pm2 logs financaskvm`
2. Ver Nginx: `tail -f /var/log/nginx/error.log`
3. Ver HestiaCP: Interface web em `https://72.60.195.200:8083`

