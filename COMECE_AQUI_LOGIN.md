# 🚀 COMECE AQUI: Corrigir Login

## ⚡ Solução em 1 Comando

Se você está no servidor (72.60.195.200), execute:

```bash
chmod +x /root/fix-login-now.sh && bash /root/fix-login-now.sh
```

**Pronto!** O script vai:
1. ✅ Verificar PostgreSQL
2. ✅ Diagnosticar problemas
3. ✅ Criar usuários (seed)
4. ✅ Reiniciar aplicação
5. ✅ Mostrar credenciais de teste

---

## 📝 Credenciais de Teste

Após executar o script:

```
Email: chorstconsult@gmail.com
Senha: Chorst@2025
URL: http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin
```

---

## 🔧 Se Preferir Fazer Manualmente

### Passo 1: Conectar ao Servidor
```bash
ssh root@72.60.195.200
```

### Passo 2: Diagnosticar
```bash
cd /root/financaskvm
npx tsx SCRIPTS/diagnose-login-issue.ts
```

### Passo 3: Criar Usuários
```bash
npx prisma db seed
```

### Passo 4: Reiniciar
```bash
pm2 restart financaskvm
```

### Passo 5: Testar
Abra o navegador e acesse:
```
http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin
```

---

## 📚 Documentação Disponível

| Arquivo | Descrição |
|---------|-----------|
| **INSTRUCOES_CORRIGIR_LOGIN.md** | Instruções rápidas e passo a passo |
| **SOLUCAO_LOGIN_PRODUCAO.md** | Guia completo com troubleshooting |
| **RESUMO_CORRECAO_LOGIN.md** | Resumo técnico da solução |
| **fix-login-now.sh** | Script automático (recomendado) |
| **test-credentials-endpoint.sh** | Teste do endpoint |

---

## 🎯 Próximos Passos

1. Execute o script: `bash /root/fix-login-now.sh`
2. Teste o login com as credenciais
3. Acesse o dashboard
4. Verifique o menu admin (se for admin)

---

## 💡 Dicas

- Se o script falhar, verifique: `pm2 logs financaskvm`
- Se PostgreSQL não estiver rodando: `systemctl start postgresql`
- Se tudo falhar, reinicie: `systemctl restart postgresql && pm2 restart financaskvm`

---

**Pronto para começar?** Execute:
```bash
bash /root/fix-login-now.sh
```
