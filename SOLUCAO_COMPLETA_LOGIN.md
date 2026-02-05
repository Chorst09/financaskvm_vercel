# 🔐 SOLUÇÃO COMPLETA: Erro de Login em Produção

## 📊 Problema

```
❌ NextAuth error: CredentialsSignin
POST http://financaskvm.72.60.195.200.sslip.io:3000/api/auth/callback/credentials 401 (Unauthorized)
```

**Causa:** Usuários não existem no banco de dados PostgreSQL

---

## ✅ Solução Rápida (Recomendado)

### Opção 1: Do Seu Computador (SSH)
```bash
chmod +x fix-login-remote.sh && bash fix-login-remote.sh
```

### Opção 2: No Servidor
```bash
ssh root@72.60.195.200
chmod +x /root/fix-login-now.sh && bash /root/fix-login-now.sh
```

**Resultado:** Login funcionando em 2-3 minutos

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

### Passo 3: Diagnosticar Problema
```bash
cd /root/financaskvm
npx tsx SCRIPTS/diagnose-login-issue.ts
```

Este script vai mostrar:
- ✅ Status da conexão com banco
- ✅ Quantos usuários existem
- ✅ Se as senhas estão configuradas
- ✅ Se as variáveis de ambiente estão corretas
- ✅ Recomendações para corrigir

### Passo 4: Executar Seed
Se o diagnóstico mostrar "NO USERS FOUND IN DATABASE":

```bash
cd /root/financaskvm

# Opção A: Seed padrão do Prisma
npx prisma db seed

# OU Opção B: Seed customizado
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

### Passo 5: Reiniciar Aplicação
```bash
# Reiniciar PM2
pm2 restart financaskvm

# Aguardar 3 segundos
sleep 3

# Verificar status
pm2 status

# Ver logs (opcional)
pm2 logs financaskvm
```

### Passo 6: Testar Login
1. Abra o navegador
2. Acesse: `http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin`
3. Use as credenciais:
   - **Email:** `chorstconsult@gmail.com`
   - **Senha:** `Chorst@2025`

---

## 🧪 Testes Adicionais

### Teste 1: Verificar Usuários no Banco
```bash
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
psql -h 127.0.0.1 -U postgres -d postgres -c \
"SELECT id, email, name, role, status FROM \"User\" LIMIT 10;"
```

**Resultado esperado:**
```
                  id                  |           email            |     name      | role  | status
──────────────────────────────────────┼────────────────────────────┼───────────────┼───────┼────────
 chorst_admin_001                     | chorstconsult@gmail.com    | Chorst Admin  | admin | active
 [uuid]                               | teste@financaskvm.com      | Usuário Teste | user  | active
```

### Teste 2: Testar Endpoint Diretamente
```bash
chmod +x /root/test-credentials-endpoint.sh && bash /root/test-credentials-endpoint.sh
```

### Teste 3: Verificar Logs da Aplicação
```bash
pm2 logs financaskvm --lines 50
```

Procure por:
- `[CREDENTIALS] Login successful` = ✅ Login funcionando
- `[AUTH] Error in credentials provider` = ❌ Erro na autenticação
- `Can't reach database` = ❌ Problema com PostgreSQL

---

## 🐛 Troubleshooting

### Erro: "Can't reach database server at `127.0.0.1:5432`"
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
# Verificar usuários
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" \
psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT COUNT(*) FROM \"User\";"

# Se vazio (0), executar seed
npx prisma db seed
```

### Erro: "Password does not match"
```bash
# Resetar senha do usuário
cd /root/financaskvm
npx tsx SCRIPTS/reset-user-password.ts

# Ou criar novo admin
npx tsx SCRIPTS/create-admin.ts
```

### Erro: "NEXTAUTH_URL mismatch"
```bash
# Verificar .env.production
cat /root/financaskvm/.env.production | grep NEXTAUTH_URL

# Deve ser:
# NEXTAUTH_URL=http://financaskvm.72.60.195.200.sslip.io
```

### Erro: "Application not responding"
```bash
# Reiniciar tudo
systemctl restart postgresql
pm2 restart financaskvm
sleep 3
pm2 status
```

---

## 📋 Checklist de Verificação

- [ ] PostgreSQL está rodando: `systemctl status postgresql`
- [ ] Conexão com banco funciona: `psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT 1"`
- [ ] Usuários existem: `SELECT COUNT(*) FROM "User";` (deve ser > 0)
- [ ] Senhas estão configuradas: `SELECT COUNT(*) FROM "User" WHERE password IS NOT NULL;` (deve ser > 0)
- [ ] Variáveis de ambiente corretas: `cat .env.production`
- [ ] Aplicação está rodando: `pm2 status` (deve estar online)
- [ ] Logs sem erros: `pm2 logs financaskvm` (procure por [ERROR])

---

## 📝 Credenciais de Teste

| Campo | Valor |
|-------|-------|
| **Email (Admin)** | `chorstconsult@gmail.com` |
| **Email (Teste)** | `teste@financaskvm.com` |
| **Senha** | `Chorst@2025` |
| **URL** | `http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin` |

---

## 📚 Scripts Criados

| Script | Descrição | Comando |
|--------|-----------|---------|
| **fix-login-now.sh** | Solução rápida no servidor | `bash /root/fix-login-now.sh` |
| **fix-login-remote.sh** | Solução rápida via SSH | `bash fix-login-remote.sh` |
| **test-credentials-endpoint.sh** | Teste do endpoint | `bash /root/test-credentials-endpoint.sh` |
| **diagnose-login-issue.ts** | Diagnóstico detalhado | `npx tsx SCRIPTS/diagnose-login-issue.ts` |
| **seed-production-database.ts** | Seed customizado | `npx tsx SCRIPTS/seed-production-database.ts` |

---

## 📚 Documentação Criada

| Arquivo | Descrição |
|---------|-----------|
| **COMECE_AQUI_LOGIN.md** | Guia rápido para começar |
| **INSTRUCOES_CORRIGIR_LOGIN.md** | Instruções passo a passo |
| **SOLUCAO_LOGIN_PRODUCAO.md** | Guia completo com troubleshooting |
| **RESUMO_CORRECAO_LOGIN.md** | Resumo técnico |
| **SOLUCAO_COMPLETA_LOGIN.md** | Este arquivo |

---

## 🚀 Próximos Passos

Após o login funcionar:

1. ✅ Acessar o dashboard
2. ✅ Verificar se o menu admin aparece (se for admin)
3. ✅ Testar funcionalidades básicas
4. ✅ Configurar Google OAuth (opcional)
5. ✅ Configurar Resend para emails (opcional)
6. ✅ Fazer backup do banco de dados

---

## 💡 Dicas Importantes

1. **PostgreSQL deve estar rodando:**
   ```bash
   systemctl status postgresql
   ```

2. **Sempre verificar logs:**
   ```bash
   pm2 logs financaskvm
   ```

3. **Se tudo falhar, reiniciar tudo:**
   ```bash
   systemctl restart postgresql
   pm2 restart financaskvm
   ```

4. **Seed deve ser executado apenas uma vez:**
   - Se executar novamente, vai atualizar os usuários existentes
   - Não vai criar duplicatas

5. **Credenciais de teste são fixas:**
   - Email: `chorstconsult@gmail.com`
   - Senha: `Chorst@2025`
   - Não mudar sem atualizar a documentação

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
   cat /tmp/logs.txt
   ```

3. Verificar variáveis de ambiente:
   ```bash
   cat /root/financaskvm/.env.production
   ```

4. Reiniciar tudo:
   ```bash
   systemctl restart postgresql
   pm2 restart financaskvm
   sleep 3
   pm2 status
   ```

---

## ✨ Resumo

| Item | Status |
|------|--------|
| **Problema** | ❌ Login retornando 401 |
| **Causa** | ❌ Usuários não existem no banco |
| **Solução** | ✅ Executar seed |
| **Comando** | ✅ `bash /root/fix-login-now.sh` |
| **Resultado** | ✅ Login funcionando |
| **Tempo** | ⏱️ 2-3 minutos |

---

**Status:** ✅ Pronto para usar

**Data:** 05/02/2026

**Versão:** 1.0

**Última atualização:** 05/02/2026
