# Guia de Rotação de Credenciais

## ⚠️ URGENTE - Credenciais Expostas

As seguintes credenciais foram expostas no repositório e precisam ser rotacionadas IMEDIATAMENTE:

1. OPENAI_API_KEY
2. DATABASE_URL
3. NEXTAUTH_SECRET
4. RESEND_API_KEY (estava escrita em `scripts/test-single-resend-key.ts`)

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
4. **Atualize no servidor:**
   - No servidor (`ssh root@209.50.241.25`), edite o `.env` da aplicação em `/var/www/financaszen`
   - Troque o valor de OPENAI_API_KEY e salve

---

## 2. DATABASE_URL

### Se estiver usando Neon/PostgreSQL:

1. **Acesse o painel do Neon:** https://console.neon.tech/
2. **Vá no seu projeto**
3. **Settings → Reset Password**
4. **Copie a nova DATABASE_URL** que será gerada
5. **Atualize no servidor:**
   - No servidor (`ssh root@209.50.241.25`), edite o `.env` da aplicação em `/var/www/financaszen`
   - Troque o valor de DATABASE_URL e salve

### Se estiver usando outro provedor:
- Siga o processo específico do seu provedor para resetar a senha do banco
- Atualize a DATABASE_URL no `.env` do servidor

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

### Atualizar no servidor:

1. Copie o novo secret gerado
2. No servidor, edite o `.env` da aplicação em `/var/www/financaszen`
3. Troque o valor de NEXTAUTH_SECRET e salve

---

## 4. RESEND_API_KEY

1. **Acesse:** https://resend.com/api-keys
2. **Revogue a chave antiga** e crie uma nova
3. No servidor, troque RESEND_API_KEY no `.env` da aplicação

---

## 5. Reiniciar a aplicação

Após atualizar TODAS as variáveis, no servidor:

```bash
pm2 restart financaszen --update-env
pm2 logs financaszen --lines 50
```

---

## 6. Verificar se Funcionou

Após reiniciar:

1. **Teste o login:** https://financaszen.chorstconsult.com.br/auth/signin
2. **Verifique os logs:** `pm2 logs financaszen`
3. **Teste funcionalidades que usam IA** (se houver)

---

## 7. Atualizar Arquivo Local (Opcional)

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
- [ ] RESEND_API_KEY rotacionada
- [ ] Variáveis atualizadas no `.env` do servidor
- [ ] Aplicação reiniciada no PM2
- [ ] Login testado e funcionando
- [ ] Logs verificados (sem erros de autenticação)

---

## 📝 Notas Importantes

1. **Não compartilhe** as novas credenciais
2. **Não commite** arquivos .env no Git
3. **Use apenas** o `.env` do servidor para produção
4. **Monitore** os logs após reiniciar para garantir que tudo funciona

---

## 🆘 Se Algo Der Errado

Se após rotacionar as credenciais algo não funcionar:

1. Verifique os logs: `pm2 logs financaszen`
2. Confirme que as variáveis foram salvas corretamente
3. Reinicie de novo com `pm2 restart financaszen --update-env`
4. Verifique se não há espaços extras nas variáveis

---

## Tempo Estimado

- Rotação de credenciais: 10-15 minutos
- Reinício no servidor: 1 minuto
- Testes: 5 minutos

**Total: ~20 minutos**
