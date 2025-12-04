# 🔑 Como Obter a API Key do Resend

## Passo a Passo Rápido

### 1. Criar Conta no Resend

1. Acesse [resend.com](https://resend.com)
2. Clique em **"Sign Up"** (Cadastrar)
3. Use seu email ou faça login com GitHub
4. Confirme seu email

### 2. Obter a API Key

1. Após fazer login, você será direcionado ao Dashboard
2. No menu lateral, clique em **"API Keys"**
3. Clique em **"Create API Key"**
4. Dê um nome (ex: "Finanças em Mãos - Produção")
5. Selecione as permissões:
   - ✅ **Sending access** (acesso de envio)
6. Clique em **"Create"**
7. **COPIE A API KEY** (ela só será mostrada uma vez!)
   - Formato: `re_xxxxxxxxxxxxxxxxxxxxxxxxxx`

### 3. Adicionar no Projeto

1. Abra o arquivo `.env.local` na raiz do projeto
2. Adicione a linha:
```env
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxx
ADMIN_EMAIL=chorstconsult@gmail.com
```
3. Salve o arquivo
4. Reinicie o servidor de desenvolvimento:
```bash
npm run dev
```

### 4. Testar o Envio

1. Acesse o sistema
2. Faça logout (se estiver logado)
3. Cadastre um novo usuário
4. Verifique:
   - ✅ Console do servidor (deve mostrar "✅ Email enviado com sucesso")
   - ✅ Email do admin (chorstconsult@gmail.com)
   - ✅ Email do novo usuário

## 📊 Plano Gratuito do Resend

O plano gratuito inclui:
- ✅ **100 emails por dia**
- ✅ **3.000 emails por mês**
- ✅ Domínio de teste (onboarding@resend.dev)
- ✅ Sem necessidade de cartão de crédito

Perfeito para começar! 🎉

## 🌐 Usar Seu Próprio Domínio (Opcional)

Para produção, é recomendado usar seu próprio domínio:

### 1. Adicionar Domínio no Resend

1. No Dashboard do Resend, vá em **"Domains"**
2. Clique em **"Add Domain"**
3. Digite seu domínio (ex: `financasemmãos.com.br`)
4. Clique em **"Add"**

### 2. Configurar DNS

O Resend mostrará os registros DNS que você precisa adicionar:

```
Tipo: TXT
Nome: @
Valor: resend-verification=xxxxxxxxxxxxx

Tipo: MX
Nome: @
Valor: feedback-smtp.us-east-1.amazonses.com
Prioridade: 10

Tipo: TXT
Nome: _dmarc
Valor: v=DMARC1; p=none; rua=mailto:dmarc@resend.dev
```

### 3. Adicionar no Provedor de Domínio

1. Acesse o painel do seu provedor (Registro.br, GoDaddy, etc.)
2. Vá em **"Gerenciar DNS"** ou **"Zona DNS"**
3. Adicione os registros fornecidos pelo Resend
4. Aguarde a propagação (pode levar até 48h, geralmente 1-2h)

### 4. Verificar Domínio

1. Volte ao Resend
2. Clique em **"Verify"** no seu domínio
3. Se tudo estiver correto, aparecerá ✅ **Verified**

### 5. Atualizar o Código

No arquivo `src/lib/email.ts`, altere:

```typescript
from: 'Finanças em Mãos <noreply@seudominio.com.br>',
```

## 🔍 Verificar Status dos Emails

1. Acesse o Dashboard do Resend
2. Vá em **"Emails"**
3. Veja todos os emails enviados com status:
   - ✅ **Delivered** (Entregue)
   - ⏳ **Queued** (Na fila)
   - ❌ **Bounced** (Rejeitado)
   - 📧 **Opened** (Aberto)

## ⚠️ Troubleshooting

### Email não está sendo enviado

1. **Verifique a API Key:**
   ```bash
   # No terminal, verifique se a variável está definida
   echo $RESEND_API_KEY
   ```

2. **Verifique os logs do servidor:**
   - Deve aparecer: `✅ Email enviado com sucesso`
   - Se aparecer: `⚠️ RESEND_API_KEY não configurada` → API Key não está no .env.local

3. **Reinicie o servidor:**
   ```bash
   # Pare o servidor (Ctrl+C) e inicie novamente
   npm run dev
   ```

### Email vai para spam

1. Use um domínio verificado (não o domínio de teste)
2. Configure SPF, DKIM e DMARC corretamente
3. Evite palavras que acionam filtros de spam
4. Mantenha uma boa taxa de entrega

### Limite de emails excedido

- Plano gratuito: 100 emails/dia
- Solução: Upgrade para plano pago ou aguarde 24h

## 💰 Planos Pagos (Opcional)

Se precisar enviar mais emails:

- **Pro:** $20/mês - 50.000 emails
- **Business:** $80/mês - 250.000 emails
- **Enterprise:** Personalizado

## 📞 Suporte

- Documentação: [resend.com/docs](https://resend.com/docs)
- Discord: [resend.com/discord](https://resend.com/discord)
- Email: support@resend.com

---

**Pronto! Agora o sistema enviará emails automaticamente! 📧**
