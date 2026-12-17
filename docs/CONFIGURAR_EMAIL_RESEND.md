# 📧 Configuração do Resend para Emails

Este guia explica como configurar o Resend para enviar emails de reset de senha e outros emails transacionais.

## 🚀 Passo a Passo

### 1. Criar Conta no Resend

1. Acesse [resend.com](https://resend.com)
2. Clique em **"Sign Up"**
3. Crie sua conta com email e senha
4. Verifique seu email

### 2. Configurar Domínio (Recomendado)

#### Opção A: Usar Domínio Próprio (Recomendado)
1. No dashboard, vá em **"Domains"**
2. Clique em **"Add Domain"**
3. Digite seu domínio (ex: `financaszen.com`)
4. Adicione os registros DNS:

```dns
# Registro TXT para verificação
TXT @ v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC...

# Registro CNAME para DKIM
CNAME resend._domainkey resend._domainkey.resend.com
```

#### Opção B: Usar Subdomínio do Resend (Mais Fácil)
- Use `onboarding@resend.dev` como remetente
- Não precisa configurar DNS
- Limitado a 100 emails/dia

### 3. Obter API Key

1. Vá em **"API Keys"** no dashboard
2. Clique em **"Create API Key"**
3. Configure:
   - **Name**: `Finanças Zen - Production`
   - **Permission**: `Sending access`
   - **Domain**: Selecione seu domínio
4. Copie a chave gerada (começa com `re_`)

### 4. Configurar Variáveis de Ambiente

#### Desenvolvimento (.env.local)
```env
# Email Service (Resend)
RESEND_API_KEY=re_SuaChaveAquiDoResend
RESEND_FROM_EMAIL=noreply@seudominio.com
```

#### Produção (Vercel/Netlify)
```env
RESEND_API_KEY=re_SuaChaveRealDeProducao
RESEND_FROM_EMAIL=noreply@financaszen.com
```

### 5. Testar Configuração

1. Acesse `/test-reset-password.html`
2. Digite um email cadastrado
3. Clique em "Solicitar Reset"
4. Verifique:
   - Console do servidor (deve mostrar "Email enviado")
   - Caixa de entrada do email
   - Pasta de spam

## 🎨 Templates de Email

### Template Atual
- ✅ Design responsivo
- ✅ Tema moderno com gradientes
- ✅ Botão CTA destacado
- ✅ Informações de segurança
- ✅ Link alternativo
- ✅ Compatível com todos os clientes de email

### Personalização
Edite o arquivo `src/lib/email-templates.ts` para:
- Alterar cores e fontes
- Adicionar logo da empresa
- Modificar textos
- Incluir links sociais

## 🔧 Troubleshooting

### Erro: "API key not found"
- Verifique se `RESEND_API_KEY` está configurada
- Confirme que a chave começa com `re_`
- Teste a chave no dashboard do Resend

### Erro: "Domain not verified"
- Aguarde até 24h para propagação DNS
- Verifique registros DNS no seu provedor
- Use `dig TXT seudominio.com` para testar

### Email não chega
1. Verifique pasta de spam
2. Confirme que o email está cadastrado
3. Teste com `onboarding@resend.dev` primeiro
4. Verifique logs no dashboard do Resend

### Rate Limits
- **Sandbox**: 100 emails/dia
- **Domínio verificado**: 3.000 emails/dia (grátis)
- **Plano pago**: Sem limites

## 📊 Monitoramento

### Dashboard do Resend
- Emails enviados/entregues
- Taxa de abertura
- Bounces e reclamações
- Logs detalhados

### Logs da Aplicação
```bash
# Desenvolvimento
npm run dev

# Procure por:
📧 Email enviado com sucesso para user@example.com
❌ Erro ao enviar email: [detalhes]
```

## 🚀 Produção

### Checklist Pré-Deploy
- [ ] Domínio verificado no Resend
- [ ] DNS configurado corretamente
- [ ] API Key de produção configurada
- [ ] Email remetente válido
- [ ] Testes realizados

### Variáveis de Ambiente
```env
# Produção
RESEND_API_KEY=re_ChaveDeProducao
RESEND_FROM_EMAIL=noreply@seudominio.com
NEXTAUTH_URL=https://seudominio.com
```

## 💡 Dicas Avançadas

### 1. Múltiplos Templates
```typescript
// src/lib/email-templates.ts
export const EmailTemplates = {
  resetPassword: generateResetPasswordEmail,
  welcome: generateWelcomeEmail,
  notification: generateNotificationEmail,
};
```

### 2. Tracking de Emails
```typescript
await resend.emails.send({
  // ... outros campos
  tags: [
    { name: 'category', value: 'password-reset' },
    { name: 'user-id', value: user.id }
  ]
});
```

### 3. Webhooks
Configure webhooks no Resend para:
- Confirmar entrega
- Detectar bounces
- Monitorar aberturas

## 📞 Suporte

- **Documentação**: [resend.com/docs](https://resend.com/docs)
- **Discord**: [resend.com/discord](https://resend.com/discord)
- **Email**: support@resend.com

---

✅ **Configuração completa!** Agora seus usuários receberão emails profissionais para reset de senha.