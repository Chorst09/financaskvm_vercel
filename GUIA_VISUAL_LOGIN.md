# 🎯 GUIA VISUAL: Corrigir Login

## 🔴 Problema

```
Você tenta fazer login e recebe:
❌ NextAuth error: CredentialsSignin
❌ 401 (Unauthorized)
```

---

## ✅ Solução em 3 Passos

### PASSO 1️⃣: Conectar ao Servidor
```bash
ssh root@72.60.195.200
```

### PASSO 2️⃣: Executar Script
```bash
chmod +x /root/fix-login-now.sh && bash /root/fix-login-now.sh
```

### PASSO 3️⃣: Testar Login
Abra o navegador e acesse:
```
http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin
```

Use:
- **Email:** `chorstconsult@gmail.com`
- **Senha:** `Chorst@2025`

---

## 📊 O Que o Script Faz

```
┌─────────────────────────────────────────┐
│ 1. Verifica PostgreSQL                  │
│    ✅ Se não estiver rodando, inicia    │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ 2. Testa Conexão com Banco              │
│    ✅ Verifica se banco está acessível  │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ 3. Executa Diagnóstico                  │
│    ✅ Identifica problemas              │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ 4. Executa Seed (se necessário)         │
│    ✅ Cria usuários de teste            │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ 5. Reinicia Aplicação                   │
│    ✅ Aplica mudanças                   │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ ✅ LOGIN FUNCIONANDO!                   │
└─────────────────────────────────────────┘
```

---

## 🎯 Resultado Final

Após executar o script, você verá:

```
═══════════════════════════════════════════════════════
✅ LOGIN FIX COMPLETE!
═══════════════════════════════════════════════════════

📝 TEST CREDENTIALS:

   Email: chorstconsult@gmail.com
   Password: Chorst@2025

🌐 Access URL:
   http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin

📊 View logs:
   pm2 logs financaskvm
```

---

## 🔍 Se Não Funcionar

### Verificar Logs
```bash
pm2 logs financaskvm --lines 50
```

Procure por:
- ✅ `[CREDENTIALS] Login successful` = OK
- ❌ `[AUTH] Error` = Problema
- ❌ `Can't reach database` = PostgreSQL offline

### Reiniciar Tudo
```bash
systemctl restart postgresql
pm2 restart financaskvm
sleep 3
pm2 status
```

### Executar Diagnóstico
```bash
cd /root/financaskvm
npx tsx SCRIPTS/diagnose-login-issue.ts
```

---

## 📋 Checklist Rápido

- [ ] Conectei ao servidor: `ssh root@72.60.195.200`
- [ ] Executei o script: `bash /root/fix-login-now.sh`
- [ ] Script terminou com sucesso
- [ ] Abri o navegador
- [ ] Acessei: `http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin`
- [ ] Usei email: `chorstconsult@gmail.com`
- [ ] Usei senha: `Chorst@2025`
- [ ] Login funcionou! ✅

---

## 💡 Dicas

| Dica | Comando |
|------|---------|
| Ver status da app | `pm2 status` |
| Ver logs | `pm2 logs financaskvm` |
| Reiniciar app | `pm2 restart financaskvm` |
| Verificar PostgreSQL | `systemctl status postgresql` |
| Iniciar PostgreSQL | `systemctl start postgresql` |
| Testar conexão BD | `psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT 1"` |

---

## 🚀 Próximos Passos

1. ✅ Login funcionando
2. ✅ Acessar dashboard
3. ✅ Verificar menu admin
4. ✅ Testar funcionalidades
5. ✅ Configurar Google OAuth (opcional)

---

## 📞 Precisa de Ajuda?

Consulte:
- `COMECE_AQUI_LOGIN.md` - Guia rápido
- `INSTRUCOES_CORRIGIR_LOGIN.md` - Instruções detalhadas
- `SOLUCAO_COMPLETA_LOGIN.md` - Guia completo com troubleshooting

---

**Pronto?** Execute:
```bash
bash /root/fix-login-now.sh
```

**Tempo estimado:** 2-3 minutos ⏱️
