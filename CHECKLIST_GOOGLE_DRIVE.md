# ✅ Checklist: Configurar Google Drive no Projeto GestaoFinkBK

## Status Atual
- ✅ Projeto identificado: **GestaoFinkBK**
- ✅ Client ID: `821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v.apps.googleusercontent.com`
- ❌ API Key: Precisa ser do mesmo projeto

## Passo 1: Criar API Key no Projeto GestaoFinkBK

1. [ ] Acesse: https://console.cloud.google.com/apis/credentials
2. [ ] Selecione o projeto **"GestaoFinkBK"** no topo
3. [ ] Clique em **"+ CREATE CREDENTIALS"**
4. [ ] Selecione **"API key"**
5. [ ] Copie a nova API Key gerada
6. [ ] Cole no `.env.local` em `NEXT_PUBLIC_GOOGLE_API_KEY`

## Passo 2: Habilitar APIs no Projeto GestaoFinkBK

1. [ ] Acesse: https://console.cloud.google.com/apis/library
2. [ ] Certifique-se que está no projeto **GestaoFinkBK**
3. [ ] Procure e habilite **"Google Drive API"**
4. [ ] Procure e habilite **"Google People API"**
5. [ ] (Opcional) Habilite **"Google Maps JavaScript API"** se usar mapas

## Passo 3: Configurar OAuth Consent Screen

1. [ ] Acesse: https://console.cloud.google.com/apis/credentials/consent
2. [ ] Certifique-se que está no projeto **GestaoFinkBK**
3. [ ] Configure:
   - [ ] **User Type**: External
   - [ ] **App name**: Finanças Zen (ou GestaoFinkBK)
   - [ ] **User support email**: seu email
   - [ ] **Developer contact**: seu email
4. [ ] Em **Scopes**, adicione:
   - [ ] `.../auth/drive.appdata`
   - [ ] `.../auth/userinfo.email`
   - [ ] `.../auth/userinfo.profile`
5. [ ] Em **Test users**, adicione seu email
6. [ ] Clique em **"SAVE AND CONTINUE"**

## Passo 4: Configurar OAuth Client ID

1. [ ] Acesse: https://console.cloud.google.com/apis/credentials
2. [ ] Edite o Client ID: `821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v`
3. [ ] Configure **Authorized JavaScript origins**:
   ```
   http://localhost:3003
   http://localhost:3000
   ```
4. [ ] Configure **Authorized redirect URIs**:
   ```
   http://localhost:3003
   http://localhost:3000
   ```
5. [ ] Clique em **"SAVE"**

## Passo 5: Atualizar .env.local

Edite o arquivo `.env.local` e substitua:

```env
# Substitua pela API Key do projeto GestaoFinkBK
NEXT_PUBLIC_GOOGLE_API_KEY=SUA_NOVA_API_KEY_AQUI

# Estas já estão corretas (do projeto GestaoFinkBK)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v.apps.googleusercontent.com
GOOGLE_CLIENT_ID=821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
```

## Passo 6: Reiniciar e Testar

```bash
# 1. Parar o servidor (Ctrl+C)

# 2. Limpar cache
rm -rf .next

# 3. Verificar configuração
node scripts/check-google-project.js

# 4. Reiniciar servidor
npm run dev

# 5. Testar
# Acesse: http://localhost:3003/settings
# Clique em "Entrar com Google"
```

## Verificação Final

Execute para confirmar que tudo está correto:

```bash
node scripts/check-google-project.js
```

Deve mostrar:
```
✅ NEXT_PUBLIC_GOOGLE_API_KEY
✅ GOOGLE_CLIENT_ID
   📌 Número do Projeto: 821215759239
✅ GOOGLE_CLIENT_SECRET
```

## Teste de Login

1. [ ] Acesse: http://localhost:3003/auth/signin
2. [ ] Faça login com email/senha
3. [ ] Vá em **Configurações**
4. [ ] Clique em **"Entrar com Google"**
5. [ ] Autorize o acesso
6. [ ] Deve aparecer: "Google Drive conectado"

## Problemas Comuns

### Ainda dá erro 400 INVALID_ARGUMENT?
- Aguarde 5-10 minutos para as alterações propagarem
- Limpe o cache do navegador (Ctrl+Shift+Delete)
- Teste em janela anônima

### Erro "redirect_uri_mismatch"?
- Verifique se as URLs estão exatamente como mostrado acima
- Não adicione `/api/auth/callback/google` para Google Drive API

### Erro "access_denied"?
- Adicione seu email em **Test users** no OAuth consent screen
- Ou publique o app (mude de Testing para Production)

## Links Rápidos

- **Credentials**: https://console.cloud.google.com/apis/credentials?project=gestaofinkbk
- **API Library**: https://console.cloud.google.com/apis/library?project=gestaofinkbk
- **OAuth Consent**: https://console.cloud.google.com/apis/credentials/consent?project=gestaofinkbk

## Resumo

✅ **Tudo deve ser do projeto GestaoFinkBK**:
- API Key → GestaoFinkBK
- Client ID → GestaoFinkBK (já está)
- Client Secret → GestaoFinkBK (já está)

❌ **NÃO misture credenciais de projetos diferentes**
