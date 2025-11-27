# Configurar Google OAuth para Login

## Passo 1: Acessar Google Cloud Console

1. Acesse: https://console.cloud.google.com/
2. Selecione seu projeto ou crie um novo

## Passo 2: Configurar Tela de Consentimento OAuth

1. Vá em: **APIs & Services** > **OAuth consent screen**
2. Escolha **External** (para testes) ou **Internal** (se tiver Google Workspace)
3. Preencha:
   - **App name**: Finanças Zen
   - **User support email**: seu email
   - **Developer contact**: seu email
4. Clique em **Save and Continue**
5. Em **Scopes**, adicione:
   - `.../auth/userinfo.email`
   - `.../auth/userinfo.profile`
6. Clique em **Save and Continue**
7. Em **Test users** (se External), adicione os emails que podem testar
8. Clique em **Save and Continue**

## Passo 3: Criar Credenciais OAuth 2.0

1. Vá em: **APIs & Services** > **Credentials**
2. Clique em **+ CREATE CREDENTIALS** > **OAuth client ID**
3. Escolha **Application type**: **Web application**
4. Preencha:
   - **Name**: Finanças Zen Web Client
   - **Authorized JavaScript origins**:
     - `http://localhost:3003`
     - `http://localhost:3000` (backup)
   - **Authorized redirect URIs**:
     - `http://localhost:3003/api/auth/callback/google`
     - `http://localhost:3000/api/auth/callback/google` (backup)
5. Clique em **CREATE**
6. Copie o **Client ID** e **Client Secret**

## Passo 4: Configurar .env.local

Adicione no arquivo `.env.local`:

```env
# NextAuth Google Provider
GOOGLE_CLIENT_ID=seu-client-id-aqui
GOOGLE_CLIENT_SECRET=seu-client-secret-aqui
NEXTAUTH_URL=http://localhost:3003
NEXTAUTH_SECRET=gere-uma-chave-secreta-aleatoria
```

Para gerar o `NEXTAUTH_SECRET`, execute:
```bash
openssl rand -base64 32
```

## Passo 5: Reiniciar o Servidor

```bash
npm run dev
```

## Verificar Configuração

Execute o script de verificação:
```bash
node scripts/check-google-config.js
```

## Problemas Comuns

### Erro: redirect_uri_mismatch
- Verifique se a URL de redirect no Google Console está exatamente igual
- Deve ser: `http://localhost:3003/api/auth/callback/google`
- Sem barra no final!

### Erro: access_denied
- Adicione seu email em **Test users** no OAuth consent screen
- Se o app estiver em "Testing", apenas emails autorizados podem fazer login

### Erro: Login não configurado
- Verifique se `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` estão no `.env.local`
- Reinicie o servidor após adicionar as variáveis

## URLs Importantes

- Google Cloud Console: https://console.cloud.google.com/
- Credentials: https://console.cloud.google.com/apis/credentials
- OAuth Consent: https://console.cloud.google.com/apis/credentials/consent
