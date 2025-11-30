# 🔧 Corrigir Erro de Login com Google

## ❌ Erro Atual
```
Login failed: Error: Google Drive não está configurado
```

## ✅ Solução

### 1. Verificar Variáveis de Ambiente

Abra o arquivo `.env.local` e confirme que tem:

```bash
GOOGLE_CLIENT_ID=207042846897-c611itcr6vpq7lk7oqu862ou4ienoubu.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
NEXTAUTH_URL=http://localhost:3003
NEXTAUTH_SECRET=USyQP2DICrL6N1B+Ruq1+9bAKZ/3n+jWg7mNxl4dhKU
```

### 2. Configurar Google Console

Acesse: https://console.cloud.google.com/apis/credentials

#### 2.1. Clique no Cliente OAuth (Cliente Web 1)

#### 2.2. Em "Authorized JavaScript origins", adicione:
```
http://localhost:3003
http://localhost:3000
```

#### 2.3. Em "Authorized redirect URIs", adicione:
```
http://localhost:3003/api/auth/callback/google
http://localhost:3000/api/auth/callback/google
```

#### 2.4. Clique em "SAVE" (Salvar)

### 3. Configurar OAuth Consent Screen

Acesse: https://console.cloud.google.com/apis/credentials/consent

#### 3.1. Verifique se está configurado:
- User Type: **External**
- App name: **Finanças em Mãos** (ou GestaoFinNeon)
- User support email: seu email
- Developer contact: seu email

#### 3.2. Em "Scopes", adicione:
- `.../auth/userinfo.email`
- `.../auth/userinfo.profile`

#### 3.3. Em "Test users", adicione seu email do Google

### 4. Reiniciar o Servidor

```bash
# Pare o servidor (Ctrl+C)
npm run dev
```

### 5. Limpar Cache do Navegador

1. Abra DevTools (F12)
2. Clique com botão direito no ícone de reload
3. Selecione "Empty Cache and Hard Reload"

### 6. Testar Novamente

1. Acesse: http://localhost:3003/auth/signin
2. Clique em "Entrar com Google"
3. Selecione sua conta Google
4. Aceite as permissões

## 🔍 Verificar Logs

Se ainda der erro, verifique o console do navegador (F12) e me envie:
- A mensagem de erro completa
- A URL que aparece quando clica no botão do Google

## 📝 Notas Importantes

- O Google pode levar 1-2 minutos para propagar as alterações
- Certifique-se de que está usando a porta 3003 (não 3000)
- O app deve estar em modo "Testing" no Google Console
- Adicione seu email como "Test user" no OAuth consent screen
