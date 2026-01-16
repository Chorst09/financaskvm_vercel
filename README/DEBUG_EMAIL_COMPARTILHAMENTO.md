# 🐛 Debug: Email de Compartilhamento Não Funciona

**Data**: 14/01/2026  
**Status**: 🔍 Investigando

## Situação Atual

- ✅ **Teste de email funciona** - Email de teste é enviado e recebido
- ❌ **Email de convite não funciona** - Convite é criado mas email não é enviado

## O Que Foi Feito

### 1. Adicionado Logs Detalhados ✅

Agora a API de convite mostra logs completos:
- 🔄 Tentando enviar email
- 📧 Email de destino
- 👤 Quem está convidando
- 🔑 Token gerado
- 🎭 Nível de acesso
- ✅ Sucesso ou ❌ Erro com detalhes

### 2. Retorno de Informações ✅

A API agora retorna:
```json
{
  "success": true,
  "inviteId": "...",
  "inviteToken": "...",
  "expiresAt": "...",
  "emailSent": true/false,
  "emailError": "mensagem de erro se houver",
  "inviteLink": "link direto para aceitar"
}
```

### 3. Interface Melhorada ✅

Se o email não for enviado:
- ⚠️ Mostra aviso ao usuário
- 📋 Oferece copiar o link manualmente
- 💬 Usuário pode enviar por WhatsApp/SMS

## Como Testar Agora

### Passo 1: Enviar Convite

1. Acesse: https://financas-neon.vercel.app/settings/shared-access
2. Clique em "Convidar Pessoa"
3. Digite um email
4. Envie o convite
5. **Observe a mensagem que aparece**:
   - ✅ "Convite enviado por email" → Funcionou!
   - ⚠️ "Convite criado, mas email não enviado" → Problema no envio

### Passo 2: Se Email Não For Enviado

Quando aparecer o aviso, você verá um popup perguntando:
```
O email não foi enviado automaticamente.

Você pode copiar o link abaixo e enviar manualmente:
https://financas-neon.vercel.app/shared-access/accept/[token]

Deseja copiar o link agora?
```

Clique em **OK** para copiar o link e envie manualmente para a pessoa.

### Passo 3: Ver Logs Detalhados

Para ver o que está acontecendo:

1. Acesse: https://vercel.com/chorstconsult-6872s-projects/financas-neon
2. Clique em **Deployments**
3. Clique no deployment mais recente
4. Clique em **Functions**
5. Procure por logs que começam com:
   - 🔄 Tentando enviar email de convite...
   - ❌ Erro ao enviar email de convite:

Os logs vão mostrar exatamente onde está o problema.

## Possíveis Causas

### 1. Problema no Template HTML

**Sintoma**: Erro ao gerar template  
**Log**: "Erro em getSharedAccessInviteTemplate"  
**Solução**: Verificar se o template está correto

### 2. Problema com Resend API

**Sintoma**: Erro ao enviar via Resend  
**Log**: "Error sending email" ou "Invalid API key"  
**Solução**: 
- Verificar se RESEND_API_KEY está correta
- Testar a chave no dashboard do Resend
- Verificar se não atingiu limite de envios

### 3. Email Bloqueado

**Sintoma**: Email enviado mas não chega  
**Log**: "Email enviado com sucesso" mas não recebe  
**Solução**:
- Verificar pasta de spam
- Verificar se email está correto
- Tentar outro email

### 4. Timeout ou Erro de Rede

**Sintoma**: Demora muito e dá timeout  
**Log**: "Timeout" ou "Network error"  
**Solução**:
- Verificar conexão com Resend
- Verificar se Resend está online: https://status.resend.com

## Comparação: Por Que Teste Funciona e Convite Não?

### Email de Teste (`/api/test-email`)
```typescript
await sendEmail({
  to: emailToSend,
  subject: 'Teste de Email',
  html: '<html>...</html>' // HTML simples
});
```

### Email de Convite (`/api/shared-access/invite`)
```typescript
const html = getSharedAccessInviteTemplate(...); // HTML complexo
await sendEmail({
  to: email,
  subject: '...',
  html: html
});
```

**Diferença**: O template do convite é mais complexo e pode ter algum problema.

## Teste Específico

Vou criar um teste para comparar os dois:

### Teste 1: Email Simples via API de Convite

Temporariamente, vamos testar se o problema é o template ou a API.

**Modificação temporária em `invite/route.ts`**:
```typescript
// Teste: usar HTML simples em vez do template
const html = '<h1>Teste de Convite</h1><p>Este é um teste simples</p>';
await sendEmail({ to: email, subject: 'Teste', html });
```

Se isso funcionar, o problema é o template.  
Se não funcionar, o problema é outra coisa.

## Próximos Passos

1. **Envie um convite** e me diga:
   - Qual mensagem apareceu?
   - O popup com o link apareceu?
   - Você conseguiu copiar o link?

2. **Verifique os logs** na Vercel:
   - Acesse: https://vercel.com/chorstconsult-6872s-projects/financas-neon
   - Vá em Deployments → Último deploy → Functions
   - Procure por logs com 🔄, ✅ ou ❌
   - Me envie os logs que aparecerem

3. **Teste o link manual**:
   - Se conseguiu copiar o link, teste abrindo no navegador
   - Veja se a página de aceitar convite abre
   - Me diga se funcionou

## Solução Temporária

Enquanto investigamos, você pode usar o **link manual**:

1. Envie o convite normalmente
2. Copie o link que aparece no popup
3. Envie o link para a pessoa por:
   - WhatsApp
   - SMS
   - Email manual
   - Qualquer outro meio

O link tem este formato:
```
https://financas-neon.vercel.app/shared-access/accept/[token-único]
```

A pessoa clica no link e consegue aceitar o convite normalmente.

## Informações para Debug

Se precisar de ajuda, me envie:

1. **Mensagem que apareceu** ao enviar convite
2. **Logs da Vercel** (se conseguir acessar)
3. **Email que tentou convidar** (para eu verificar se há algo especial)
4. **Print da tela** se possível

---

**Deploy atual**: https://financas-neon.vercel.app  
**Última atualização**: 14/01/2026  
**Status**: Aguardando teste do usuário

