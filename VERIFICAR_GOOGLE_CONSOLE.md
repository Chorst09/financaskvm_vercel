# ✅ Verificar Google Console para Login com Google

## Status Atual
- ✅ GOOGLE_CLIENT_ID configurado
- ✅ GOOGLE_CLIENT_SECRET configurado  
- ✅ NEXTAUTH_URL configurado
- ✅ NEXTAUTH_SECRET gerado
- ✅ Botão "Entrar com Google" adicionado

## ⚠️ IMPORTANTE: Verificar no Google Console

Acesse: https://console.cloud.google.com/apis/credentials

### 1. Verificar OAuth 2.0 Client ID

Encontre o client ID: `821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v`

Clique para editar e verifique:

#### Authorized JavaScript origins:
```
http://localhost:3003
http://localhost:3000
```

#### Authorized redirect URIs:
```
http://localhost:3003/api/auth/callback/google
http://localhost:3000/api/auth/callback/google
```

**ATENÇÃO**: 
- Não pode ter barra `/` no final!
- Deve ser exatamente `http://localhost:3003/api/auth/callback/google`

### 2. Verificar OAuth Consent Screen

Acesse: https://console.cloud.google.com/apis/credentials/consent

#### Se o app estiver em "Testing":
- Adicione seu email em **Test users**
- Apenas emails autorizados podem fazer login

#### Scopes necessários:
- `.../auth/userinfo.email`
- `.../auth/userinfo.profile`

### 3. Testar o Login

1. Reinicie o servidor:
```bash
npm run dev
```

2. Acesse: http://localhost:3003/auth/signin

3. Clique em "Entrar com Google"

4. Se der erro, verifique o console do navegador

## Erros Comuns

### redirect_uri_mismatch
**Solução**: Adicione a URL exata no Google Console:
```
http://localhost:3003/api/auth/callback/google
```

### access_denied
**Solução**: Adicione seu email em Test users no OAuth consent screen

### Login não configurado
**Solução**: Reinicie o servidor após configurar as variáveis de ambiente

## Comandos Úteis

```bash
# Verificar configuração
node scripts/check-google-config.js

# Reiniciar servidor
npm run dev

# Ver logs do NextAuth (adicione no .env.local)
NEXTAUTH_DEBUG=true
```

## Links Importantes

- **Credentials**: https://console.cloud.google.com/apis/credentials
- **OAuth Consent**: https://console.cloud.google.com/apis/credentials/consent
- **Documentação NextAuth**: https://next-auth.js.org/providers/google
