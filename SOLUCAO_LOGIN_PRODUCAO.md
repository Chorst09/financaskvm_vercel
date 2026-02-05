# 🔐 Solução: Erro de Login em Produção

## Problema
```
❌ NextAuth error: CredentialsSignin
POST http://financaskvm.72.60.195.200.sslip.io:3000/api/auth/callback/credentials 401 (Unauthorized)
```

## Causa Raiz
O erro 401 significa que as credenciais estão sendo rejeitadas. Isso pode ser por:
1. **Usuários não existem no banco de dados** (seed não foi executado)
2. **Senhas não foram criadas corretamente** (hash incorreto)
3. **Banco de dados não está acessível** (conexão PostgreSQL falha)

---

## ✅ Solução Passo a Passo

### PASSO 1: Conectar ao Servidor
```bash
ssh root@72.60.195.200
```

### PASSO 2: Verificar PostgreSQL
```bash
# Verificar se PostgreSQL está rodando
systemctl status postgresql

# Se não estiver rodando, iniciar
systemctl start postgresql

# Testar conexão
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT 1"
```

**Resultado esperado:**
```
 ?column?
----------
        1
(1 row)
```

### PASSO 3: Diagnosticar o Problema
```bash
cd /root/financaskvm

# Executar diagnóstico
npx tsx SCRIPTS/diagnose-login-issue.ts
```

Este script vai verificar:
- ✅ Conexão com banco de dados
- ✅ Usuários existentes
- ✅ Senhas configuradas
- ✅ Variáveis de ambiente

### PASSO 4: Executar Seed (se necessário)
Se o diagnóstico mostrar "NO USERS FOUND IN DATABASE":

```bash
cd /root/financaskvm

# Opção A: Usar seed padrão do Prisma
npx prisma db seed

# OU Opção B: Usar script customizado
npx tsx SCRIPTS/seed-production-database.ts
```

**Resultado esperado:**
```
═══════════════════════════════════════════════════════
✅ SEED COMPLETED SUCCESSFULLY!
═══════════════════════════════════════════════════════

📝 TEST CREDENTIALS:

   👤 ADMIN:
      Email: chorstconsult@gmail.com
      Password: Chorst@2025

   👤 TEST USER:
      Email: teste@financaskvm.com
      Password: Chorst@2025
```

### PASSO 5: Reiniciar Aplicação
```bash
# Reiniciar PM2
pm2 restart financaskvm

# Aguardar 3 segundos
sleep 3

# Verificar status
pm2 status

# Ver logs
pm2 logs financaskvm
```

### PASSO 6: Testar Login
1. Abra o navegador
2. Acesse: `http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin`
3. Use as credenciais:
   - **Email:** `chorstconsult@gmail.com`
   - **Senha:** `Chorst@2025`

---

## 🔧 Troubleshooting

### Erro: "Can't reach database server"
```bash
# Verificar se PostgreSQL está rodando
systemctl status postgresql

# Iniciar PostgreSQL
systemctl start postgresql

# Verificar porta 5432
netstat -tlnp | grep 5432
```

### Erro: "Prisma not found"
```bash
cd /root/financaskvm
npm install
```

### Erro: "User not found"
```bash
# Verificar usuários no banco
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT email, role FROM \"User\";"

# Se vazio, executar seed
npx prisma db seed
```

### Erro: "Password does not match"
```bash
# Resetar senha do usuário
npx tsx SCRIPTS/reset-user-password.ts

# Ou criar novo admin
npx tsx SCRIPTS/create-admin.ts
```

### Erro: "NEXTAUTH_URL mismatch"
Verificar `.env.production`:
```bash
cat /root/financaskvm/.env.production | grep NEXTAUTH_URL
```

Deve ser:
```
NEXTAUTH_URL=http://financaskvm.72.60.195.200.sslip.io
```

---

## 📊 Verificação Final

### Verificar Usuários no Banco
```bash
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
psql -h 127.0.0.1 -U postgres -d postgres -c \
"SELECT id, email, name, role, status FROM \"User\" LIMIT 10;"
```

### Verificar Logs da Aplicação
```bash
pm2 logs financaskvm --lines 50
```

Procure por:
- `[CREDENTIALS] Login successful` = Login funcionando
- `[AUTH] Error in credentials provider` = Erro na autenticação
- `[JWT]` = Problemas com token JWT

### Testar Endpoint Diretamente
```bash
curl -X POST http://financaskvm.72.60.195.200.sslip.io:3000/api/auth/callback/credentials \
  -H "Content-Type: application/json" \
  -d '{
    "email": "chorstconsult@gmail.com",
    "password": "Chorst@2025"
  }'
```

---

## 📝 Credenciais de Teste

| Campo | Valor |
|-------|-------|
| **Email (Admin)** | `chorstconsult@gmail.com` |
| **Email (Teste)** | `teste@financaskvm.com` |
| **Senha** | `Chorst@2025` |
| **URL** | `http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin` |

---

## 🚀 Próximos Passos

Após o login funcionar:

1. ✅ Acessar dashboard
2. ✅ Verificar menu admin (se for admin)
3. ✅ Testar funcionalidades básicas
4. ✅ Configurar Google OAuth (opcional)
5. ✅ Configurar Resend para emails (opcional)

---

## 📞 Suporte

Se o problema persistir:

1. Executar diagnóstico completo:
   ```bash
   npx tsx SCRIPTS/diagnose-login-issue.ts
   ```

2. Coletar logs:
   ```bash
   pm2 logs financaskvm > /tmp/logs.txt
   ```

3. Verificar variáveis de ambiente:
   ```bash
   cat /root/financaskvm/.env.production
   ```

4. Reiniciar tudo:
   ```bash
   systemctl restart postgresql
   pm2 restart financaskvm
   ```
