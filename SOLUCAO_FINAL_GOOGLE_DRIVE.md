# ✅ Solução Final - Google Drive

## Status Atual
✅ API Key configurada: `AIzaSyBawqFS8_gnCd9dr3eAhSro2elNUQOV5tM`
✅ Client ID configurado: `821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v`
✅ Ambos do projeto: **GestaoFinkBK**
❌ Erro 502: APIs não habilitadas ou URLs não configuradas

## Passo 1: Habilitar APIs no Projeto GestaoFinkBK

### 1.1 Acessar API Library
https://console.cloud.google.com/apis/library?project=gestaofinkbk

### 1.2 Habilitar Google Drive API
1. Procure por: **"Google Drive API"**
2. Clique nela
3. Clique em **"ENABLE"** (Ativar)
4. Aguarde a ativação

### 1.3 Habilitar Google People API  
1. Procure por: **"Google People API"**
2. Clique nela
3. Clique em **"ENABLE"** (Ativar)
4. Aguarde a ativação

## Passo 2: Configurar OAuth Client ID

### 2.1 Acessar Credentials
https://console.cloud.google.com/apis/credentials?project=gestaofinkbk

### 2.2 Editar OAuth Client ID
1. Encontre: `821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v`
2. Clique no ícone de editar (lápis)

### 2.3 Configurar Authorized JavaScript origins
Adicione EXATAMENTE estas URLs (sem barra no final):
```
http://localhost:3003
http://localhost:3000
```

### 2.4 Configurar Authorized redirect URIs
Adicione EXATAMENTE estas URLs (sem barra no final):
```
http://localhost:3003
http://localhost:3000
```

**IMPORTANTE**: Para Google Drive, NÃO adicione `/api/auth/callback/google`

### 2.5 Salvar
Clique em **"SAVE"** e aguarde 5 minutos para propagar

## Passo 3: Configurar OAuth Consent Screen

### 3.1 Acessar OAuth Consent
https://console.cloud.google.com/apis/credentials/consent?project=gestaofinkbk

### 3.2 Configurar App
- **User Type**: External
- **App name**: Finanças Zen
- **User support email**: seu email
- **Developer contact**: seu email

### 3.3 Adicionar Scopes
Clique em "ADD OR REMOVE SCOPES" e adicione:
- `https://www.googleapis.com/auth/drive.appdata`
- `https://www.googleapis.com/auth/userinfo.email`
- `https://www.googleapis.com/auth/userinfo.profile`

### 3.4 Adicionar Test Users
Se o app estiver em "Testing", adicione seu email do Google em **Test users**

### 3.5 Salvar
Clique em **"SAVE AND CONTINUE"**

## Passo 4: Reiniciar e Testar

```bash
# O servidor já está rodando, mas vamos reiniciar
# Ctrl+C no terminal ou:
```

Depois de fazer as configurações acima, me avise que eu reinicio o servidor e testamos!

## Checklist Rápido

- [ ] Google Drive API habilitada no projeto GestaoFinkBK
- [ ] Google People API habilitada no projeto GestaoFinkBK
- [ ] OAuth Client ID configurado com URLs corretas
- [ ] OAuth Consent Screen configurado
- [ ] Test users adicionado (se em Testing)
- [ ] Aguardou 5 minutos após salvar
- [ ] Servidor reiniciado

## Links Diretos (Projeto GestaoFinkBK)

- **API Library**: https://console.cloud.google.com/apis/library?project=gestaofinkbk
- **Credentials**: https://console.cloud.google.com/apis/credentials?project=gestaofinkbk
- **OAuth Consent**: https://console.cloud.google.com/apis/credentials/consent?project=gestaofinkbk
- **Google Drive API**: https://console.cloud.google.com/apis/library/drive.googleapis.com?project=gestaofinkbk
- **Google People API**: https://console.cloud.google.com/apis/library/people.googleapis.com?project=gestaofinkbk

## Após Configurar

Me avise quando terminar e eu:
1. Reinicio o servidor
2. Testo a configuração
3. Verifico se está tudo funcionando
