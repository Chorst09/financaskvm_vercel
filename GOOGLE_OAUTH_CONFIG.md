# ✅ Configuração do Google OAuth - Completa

## Credenciais Configuradas

### API Key
```
AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E
```

### OAuth 2.0 Client
```
Client ID: 207042846897-c611itcr6vpq7lk7oqu862ou4ienoubu.apps.googleusercontent.com
Client Secret: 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
```

## ⚙️ Configurações Necessárias no Google Console

### 1. Authorized JavaScript Origins

No Google Console → Credentials → Cliente Web 1 → Editar

Adicione estas URLs:
```
http://localhost:3003
http://localhost:3000
https://seu-dominio-producao.vercel.app
https://seu-dominio-producao.netlify.app
```

### 2. Authorized Redirect URIs

Adicione estas URLs:
```
http://localhost:3003/api/auth/callback/google
http://localhost:3000/api/auth/callback/google
https://seu-dominio-producao.vercel.app/api/auth/callback/google
https://seu-dominio-producao.netlify.app/api/auth/callback/google
```

### 3. APIs Habilitadas

Certifique-se de que estas APIs estão habilitadas:
- ✅ Google Maps JavaScript API
- ✅ Places API
- ✅ Directions API
- ✅ Google Drive API (opcional - para backup)

## 🧪 Testar Localmente

1. Reinicie o servidor:
   ```bash
   npm run dev
   ```

2. Acesse: http://localhost:3003/auth/signin

3. Clique em "Entrar com Google"

4. Você deve ver a tela de consentimento do Google

## 🚀 Deploy em Produção

Quando fizer deploy, adicione estas variáveis de ambiente no Vercel/Netlify:

```bash
GOOGLE_CLIENT_ID=207042846897-c611itcr6vpq7lk7oqu862ou4ienoubu.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
NEXTAUTH_URL=https://seu-dominio.vercel.app
NEXTAUTH_SECRET=USyQP2DICrL6N1B+Ruq1+9bAKZ/3n+jWg7mNxl4dhKU
```

## 🔒 Segurança

- ✅ Nunca commite o `.env.local` no Git
- ✅ O `.gitignore` já está configurado para ignorar arquivos `.env*`
- ✅ Use variáveis de ambiente diferentes para produção
- ✅ Rotacione o Client Secret periodicamente

## 📝 Notas

- O login com Google é opcional
- Usuários podem continuar usando email/senha
- O Google OAuth permite login mais rápido e seguro
- Não é necessário para o funcionamento básico do sistema
