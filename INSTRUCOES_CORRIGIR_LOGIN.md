# 🔐 Instruções: Corrigir Erro de Login

## ⚡ Solução Rápida (1 Comando)

Se você está no servidor, execute:

```bash
chmod +x /root/fix-login-now.sh && bash /root/fix-login-now.sh
```

Este script vai:
1. ✅ Verificar PostgreSQL
2. ✅ Testar conexão com banco
3. ✅ Diagnosticar problemas
4. ✅ Executar seed (se necessário)
5. ✅ Reiniciar aplicação
6. ✅ Mostrar status

---

## 🔧 Solução Manual (Passo a Passo)

### Passo 1: Conectar ao Servidor
```bash
ssh root@72.60.195.200
```

### Passo 2: Verificar PostgreSQL
```bash
# Verificar status
systemctl status postgresql

# Se não estiver rodando:
systemctl start postgresql
```

### Passo 3: Diagnosticar Problema
```bash
cd /root/financaskvm
npx tsx SCRIPTS/diagnose-login-issue.ts
```

Este comando vai mostrar:
- ✅ Se banco de dados está acessível
- ✅ Quantos usuários existem
- ✅ Se as senhas estão configuradas
- ✅ Se as variáveis de ambiente estão corretas

### Passo 4: Executar Seed (se necessário)

Se o diagnóstico mostrar "NO USERS FOUND IN DATABASE":

```bash
cd /root/financaskvm

# Opção A: Seed padrão
npx prisma db seed

# OU Opção B: Seed customizado
npx tsx SCRIPTS/seed-production-database.ts
```

### Passo 5: Reiniciar Aplicação
```bash
pm2 restart financaskvm
sleep 3
pm2 status
```

### Passo 6: Testar Login
Abra o navegador e acesse:
```
http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin
```

Use:
- **Email:** `chorstconsult@gmail.com`
- **Senha:** `Chorst@2025`

---

## 🐛 Se Ainda Não Funcionar

### Verificar Logs
```bash
pm2 logs financaskvm --lines 100
```

Procure por:
- `[CREDENTIALS] Login successful` = OK
- `[AUTH] Error` = Problema na autenticação
- `Can't reach database` = Problema com PostgreSQL

### Verificar Usuários no Banco
```bash
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
psql -h 127.0.0.1 -U postgres -d postgres -c \
"SELECT email, role, status FROM \"User\";"
```

### Resetar Senha de um Usuário
```bash
cd /root/financaskvm
npx tsx SCRIPTS/reset-user-password.ts
```

### Reiniciar Tudo
```bash
# Reiniciar PostgreSQL
systemctl restart postgresql

# Aguardar
sleep 2

# Reiniciar aplicação
pm2 restart financaskvm

# Ver status
pm2 status
```

---

## 📋 Checklist de Verificação

- [ ] PostgreSQL está rodando: `systemctl status postgresql`
- [ ] Conexão com banco funciona: `psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT 1"`
- [ ] Usuários existem no banco: `SELECT COUNT(*) FROM "User";`
- [ ] Variáveis de ambiente estão corretas: `cat .env.production`
- [ ] Aplicação está rodando: `pm2 status`
- [ ] Logs não mostram erros: `pm2 logs financaskvm`

---

## 📝 Credenciais de Teste

```
Email: chorstconsult@gmail.com
Senha: Chorst@2025
URL: http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin
```

---

## 🚀 Próximos Passos

Após o login funcionar:

1. Acessar o dashboard
2. Verificar se o menu admin aparece (se for admin)
3. Testar funcionalidades básicas
4. Configurar Google OAuth (opcional)
5. Configurar Resend para emails (opcional)

---

## 💡 Dicas

- Se o seed falhar, verifique se PostgreSQL está rodando
- Se o login falhar, verifique os logs: `pm2 logs financaskvm`
- Se a aplicação não responder, reinicie: `pm2 restart financaskvm`
- Se tudo falhar, reinicie o servidor: `systemctl restart postgresql && pm2 restart financaskvm`

---

## 📞 Suporte

Para mais informações, veja:
- `SOLUCAO_LOGIN_PRODUCAO.md` - Guia completo de troubleshooting
- `STATUS_ATUAL.md` - Status atual do sistema
- `SETUP_COMPLETO_NOVO.md` - Guia de setup completo
