# Guia de Rotação de Credenciais

## ⚠️ URGENTE - Credenciais Expostas

As seguintes credenciais foram expostas no repositório e precisam ser rotacionadas IMEDIATAMENTE:

1. OPENAI_API_KEY
2. DATABASE_URL
3. NEXTAUTH_SECRET

---

## 1. OPENAI_API_KEY

### Passo a Passo:

1. **Acesse:** https://platform.openai.com/api-keys
2. **Revogue a chave antiga:**
   - Encontre a chave atual na lista
   - Clique em "Revoke" ou "Delete"
3. **Crie uma nova chave:**
   - Clique em "Create new secret key"
   - Dê um nome: "FinancasZen Production"
   - Copie a nova chave (ela só aparece uma vez!)
4. **Atualize no Vercel:**
   - Vá em: https://vercel.com/dashboard
   - Selecione o projeto "financaskvm-vercel"
   - Settings → Environment Variables
   - Encontre OPENAI_API_KEY
   - Clique em "Edit" e cole a nova chave
   - Salve

---

## 2. DATABASE_URL

### Se estiver usando Neon/PostgreSQL:

1. **Acesse o painel do Neon:** https://console.neon.tech/
2. **Vá no seu projeto**
3. **Settings → Reset Password**
4. **Copie a nova DATABASE_URL** que será gerada
5. **Atualize no Vercel:**
   - Settings → Environment Variables
   - Edite DATABASE_URL
   - Cole a nova URL
   - Salve

### Se estiver usando outro provedor:
- Siga o processo específico do seu provedor para resetar a senha do banco
- Atualize a DATABASE_URL no Vercel

---

## 3. NEXTAUTH_SECRET

### Gerar novo secret:

Execute no terminal:

```bash
openssl rand -base64 32
```

Ou use este comando Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Atualizar no Vercel:

1. Copie o novo secret gerado
2. Vá em: https://vercel.com/dashboard
3. Selecione o projeto "financaskvm-vercel"
4. Settings → Environment Variables
5. Encontre NEXTAUTH_SECRET
6. Clique em "Edit" e cole o novo secret
7. Salve

---

## 4. Forçar Redeploy no Vercel

Após atualizar TODAS as variáveis:

### Opção 1 - Via Dashboard:
1. Vá em: https://vercel.com/dashboard
2. Selecione o projeto "financaskvm-vercel"
3. Clique em "Deployments"
4. No último deployment, clique nos 3 pontinhos (...)
5. Clique em "Redeploy"
6. Confirme

### Opção 2 - Via CLI (se estiver logado):
```bash
vercel --prod
```

---

## 5. Verificar se Funcionou

Após o deploy:

1. **Teste o login:** https://financaskvm-vercel.vercel.app
2. **Verifique os logs:** Deployments → View Function Logs
3. **Teste funcionalidades que usam IA** (se houver)

---

## 6. Atualizar Arquivo Local (Opcional)

Se você tem um arquivo `.env.production.local` local:

```bash
# Edite o arquivo
nano .env.production.local

# Atualize as 3 variáveis com os novos valores
OPENAI_API_KEY=sk-proj-nova-chave-aqui
DATABASE_URL=postgresql://nova-url-aqui
NEXTAUTH_SECRET=novo-secret-aqui
```

---

## ✅ Checklist de Segurança

- [ ] OPENAI_API_KEY rotacionada
- [ ] Chave antiga da OpenAI revogada
- [ ] DATABASE_URL atualizada
- [ ] NEXTAUTH_SECRET regenerado
- [ ] Variáveis atualizadas no Vercel
- [ ] Redeploy realizado
- [ ] Login testado e funcionando
- [ ] Logs verificados (sem erros de autenticação)

---

## 📝 Notas Importantes

1. **Não compartilhe** as novas credenciais
2. **Não commite** arquivos .env no Git
3. **Use apenas** variáveis de ambiente do Vercel para produção
4. **Monitore** os logs após o deploy para garantir que tudo funciona

---

## 🆘 Se Algo Der Errado

Se após rotacionar as credenciais algo não funcionar:

1. Verifique os logs no Vercel: Deployments → View Function Logs
2. Confirme que as variáveis foram salvas corretamente
3. Tente fazer um novo redeploy
4. Verifique se não há espaços extras nas variáveis

---

## Tempo Estimado

- Rotação de credenciais: 10-15 minutos
- Deploy no Vercel: 2-3 minutos
- Testes: 5 minutos

**Total: ~20 minutos**
