# Correção: Erro de Permissão no Login com Google

## 🐛 Problema

Ao fazer login com Google, aparece erro de permissão relacionado aos escopos OAuth.

## ✅ Solução Implementada

### 1. Atualização do GoogleProvider

Adicionei configuração explícita de escopos no `src/lib/auth.ts`:

```typescript
GoogleProvider({
  clientId: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  authorization: {
    params: {
      prompt: "consent",
      access_type: "offline",
      response_type: "code",
      scope: "openid email profile"
    }
  }
})
```

**O que isso faz:**
- `prompt: "consent"` - Sempre pede consentimento do usuário
- `access_type: "offline"` - Permite refresh token
- `response_type: "code"` - Usa authorization code flow
- `scope: "openid email profile"` - Solicita apenas dados básicos

### 2. Verificar Configuração no Google Cloud Console

Você precisa verificar se os escopos estão configurados corretamente:

#### Passo 1: Acessar o Google Cloud Console

1. Acesse: https://console.cloud.google.com/
2. Selecione seu projeto
3. Vá em **APIs & Services** > **OAuth consent screen**

#### Passo 2: Verificar Escopos

Na seção **Scopes**, certifique-se de que os seguintes escopos estão adicionados:

- ✅ `openid`
- ✅ `email` (`.../auth/userinfo.email`)
- ✅ `profile` (`.../auth/userinfo.profile`)

**Se não estiverem:**

1. Clique em **EDIT APP**
2. Vá até a seção **Scopes**
3. Clique em **ADD OR REMOVE SCOPES**
4. Marque:
   - `openid`
   - `.../auth/userinfo.email`
   - `.../auth/userinfo.profile`
5. Clique em **UPDATE**
6. Clique em **SAVE AND CONTINUE**

#### Passo 3: Verificar Status da Tela de Consentimento

Se o app estiver em modo **Testing**:

1. Vá em **OAuth consent screen**
2. Verifique se seu email está na lista de **Test users**
3. Se não estiver, clique em **ADD USERS** e adicione seu email

**Importante:** Em modo Testing, apenas usuários na lista podem fazer login!

#### Passo 4: Verificar Redirect URIs

1. Vá em **Credentials**
2. Clique no seu OAuth 2.0 Client ID
3. Verifique se está configurado:

**Authorized JavaScript origins:**
```
http://localhost:3003
```

**Authorized redirect URIs:**
```
http://localhost:3003/api/auth/callback/google
```

### 3. Limpar Cache do Navegador

Após fazer as alterações:

1. Abra o DevTools (F12)
2. Vá em **Application** > **Storage**
3. Clique em **Clear site data**
4. Feche e abra o navegador novamente

### 4. Testar Novamente

1. Acesse: http://localhost:3003/auth/signin
2. Clique em "Continuar com Google"
3. Você deve ver a tela de consentimento do Google
4. Aceite as permissões
5. Deve fazer login com sucesso

## 🔍 Troubleshooting

### Erro: "Access blocked: This app's request is invalid"

**Causa:** Escopos não configurados na tela de consentimento

**Solução:**
1. Vá em **OAuth consent screen**
2. Clique em **EDIT APP**
3. Adicione os escopos necessários (veja Passo 2 acima)

### Erro: "Error 403: access_denied"

**Causa:** Seu email não está na lista de test users

**Solução:**
1. Vá em **OAuth consent screen**
2. Role até **Test users**
3. Clique em **ADD USERS**
4. Adicione seu email

### Erro: "redirect_uri_mismatch"

**Causa:** URL de callback não está configurada

**Solução:**
1. Vá em **Credentials**
2. Edite seu OAuth 2.0 Client ID
3. Adicione: `http://localhost:3003/api/auth/callback/google`

### Erro: "invalid_client"

**Causa:** Client ID ou Secret incorretos

**Solução:**
1. Verifique o arquivo `.env.local`
2. Confirme que `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` estão corretos
3. Reinicie o servidor: `npm run dev`

## 📋 Checklist de Verificação

- [ ] Escopos configurados no Google Cloud Console
- [ ] Email adicionado aos test users (se em modo Testing)
- [ ] Redirect URI configurada corretamente
- [ ] Variáveis de ambiente corretas no `.env.local`
- [ ] Cache do navegador limpo
- [ ] Servidor reiniciado

## 🎯 Próximos Passos

Após corrigir:

1. Teste o login com Google
2. Verifique se o modal de boas-vindas aparece
3. Teste as duas opções do modal
4. Confirme que o segundo login vai direto para /home

## 📝 Logs para Debug

Se ainda houver problemas, verifique os logs:

### No Console do Navegador (F12):

Procure por erros relacionados a:
- `oauth`
- `google`
- `permission`
- `scope`

### No Terminal do Servidor:

Procure por:
```
🔐 Sign in event: { ... }
Error checking user status during sign in: ...
```

### Testar Manualmente os Escopos:

Você pode testar se os escopos estão funcionando:

1. Acesse: https://developers.google.com/oauthplayground/
2. Configure:
   - OAuth flow: Server-side
   - OAuth endpoints: Google OAuth2 API v2
3. Selecione os escopos:
   - `openid`
   - `email`
   - `profile`
4. Clique em **Authorize APIs**
5. Se funcionar, os escopos estão corretos

## 🔐 Segurança

**Importante:** Os escopos `openid email profile` são os mínimos necessários para:
- Identificar o usuário
- Obter email e nome
- Criar/atualizar conta no sistema

**Não** solicitamos acesso a:
- Google Drive (isso é feito separadamente, se o usuário escolher)
- Gmail
- Calendar
- Outros serviços

Isso garante que o usuário tenha controle total sobre suas permissões.
