# Como Verificar se Email de Convite Foi Enviado

## Passo a Passo

### 1. Abrir DevTools
1. Abra o navegador (Chrome/Safari/Firefox)
2. Pressione **F12** (ou Cmd+Option+I no Mac)
3. Vá na aba **Network** (Rede)
4. Deixe aberto

### 2. Enviar Convite
1. Vá em **Configurações** → **Compartilhamento de Acesso**
2. Digite o email da pessoa
3. Escolha o papel (Membro, Visualizador, etc.)
4. Clique em **Enviar Convite**

### 3. Verificar Resposta
1. No DevTools, procure a requisição **`invite`** (ou `/api/families/invite`)
2. Clique nela
3. Vá na aba **Response** (Resposta)
4. Você verá algo assim:

#### ✅ Se o email foi enviado com sucesso:
```json
{
  "success": true,
  "invitationId": "abc123...",
  "token": "def456...",
  "expiresAt": "2026-01-18T12:00:00.000Z",
  "emailSent": true,           ← DEVE SER TRUE
  "emailError": null,          ← DEVE SER NULL
  "inviteLink": "http://localhost:3003/families/accept-invite/def456..."
}
```

**O que fazer:**
- ✅ Email foi enviado!
- Verificar pasta de SPAM do destinatário
- Ou usar o `inviteLink` diretamente (copiar e enviar via WhatsApp)

#### ❌ Se houve erro ao enviar email:
```json
{
  "success": true,
  "invitationId": "abc123...",
  "token": "def456...",
  "expiresAt": "2026-01-18T12:00:00.000Z",
  "emailSent": false,          ← FALSE = NÃO ENVIOU
  "emailError": "Domain not verified",  ← MOTIVO DO ERRO
  "inviteLink": "http://localhost:3003/families/accept-invite/def456..."
}
```

**O que fazer:**
- ❌ Email NÃO foi enviado
- Ver o `emailError` para saber o motivo
- Usar o `inviteLink` diretamente (copiar e enviar via WhatsApp)

### 4. Verificar Logs do Servidor
No terminal onde o servidor está rodando, você deve ver:

#### ✅ Sucesso:
```
✅ Email enviado com sucesso: { 
  to: 'email@exemplo.com', 
  subject: 'Convite para Família no Finanças Zen', 
  id: 'abc123...' 
}
```

#### ❌ Erro:
```
❌ Erro ao enviar email de convite: [mensagem de erro]
```

## Erros Comuns

### Erro: "Domain not verified"
**Causa:** O domínio `financaszen.com.br` não está verificado no Resend

**Solução:**
1. Acessar https://resend.com/domains
2. Verificar o domínio `financaszen.com.br`
3. Ou usar domínio de teste: `onboarding@resend.dev`

### Erro: "Invalid API key"
**Causa:** RESEND_API_KEY inválida ou expirada

**Solução:**
1. Verificar `.env.local`:
   ```bash
   grep RESEND_API_KEY .env.local
   ```
2. Gerar nova chave em https://resend.com/api-keys
3. Atualizar `.env.local`
4. Reiniciar servidor

### Erro: "Rate limit exceeded"
**Causa:** Atingiu limite de envio do Resend (plano gratuito: 100 emails/dia)

**Solução:**
1. Aguardar 24h
2. Ou fazer upgrade do plano Resend
3. Ou usar link direto do convite

### Email não chegou (sem erro)
**Possíveis causas:**
1. Email foi para SPAM/Lixo Eletrônico
2. Email do destinatário está incorreto
3. Servidor de email do destinatário bloqueou

**Solução:**
1. Verificar pasta de SPAM
2. Verificar se email está correto
3. Usar link direto do convite

## Solução Alternativa: Link Direto

Se o email não está chegando, você pode:

1. **Copiar o link** que aparece na resposta (`inviteLink`)
2. **Enviar manualmente** via:
   - WhatsApp
   - Telegram
   - SMS
   - Qualquer outro meio

O link funciona da mesma forma que o email!

## Teste Rápido

Execute este comando para testar o envio de email:

```bash
npx tsx scripts/test-email-invite.ts
```

Isso vai tentar enviar um email de teste e mostrar se funcionou ou não.

## Checklist

- [ ] DevTools aberto na aba Network
- [ ] Convite enviado
- [ ] Resposta mostra `emailSent: true`
- [ ] Logs do servidor mostram "Email enviado com sucesso"
- [ ] Verificou pasta de SPAM
- [ ] Email do destinatário está correto
- [ ] RESEND_API_KEY está configurada
- [ ] Domínio está verificado no Resend

## Precisa de Ajuda?

Se nenhuma das soluções acima funcionou:

1. **Copie a resposta completa** da requisição `/api/families/invite`
2. **Copie os logs do servidor** (últimas 20 linhas)
3. **Me envie** para análise

Vou identificar o problema exato!
