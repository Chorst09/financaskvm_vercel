# Configuração do Google OAuth

Este guia explica como configurar o login com Google no sistema Finanças em Mãos.

## Por que configurar?

O Google OAuth permite:
- **Login com Google**: Usuários podem fazer login usando suas contas Google
- **Backup no Google Drive**: Backup automático dos dados financeiros
- **Experiência melhorada**: Fluxo de boas-vindas para novos usuários

## Passo a Passo

### 1. Acessar o Google Cloud Console

1. Acesse: https://console.cloud.google.com/
2. Faça login com sua conta Google
3. Crie um novo projeto ou selecione um existente

### 2. Habilitar APIs necessárias

1. No menu lateral, vá em **APIs & Services** > **Library**
2. Procure e habilite:
   - **Google Drive API** (para backup)
   - **Google+ API** (para login)

### 3. Criar credenciais OAuth 2.0

1. Vá em **APIs & Services** > **Credentials**
2. Clique em **+ CREATE CREDENTIALS** > **OAuth client ID**
3. Se solicitado, configure a tela de consentimento OAuth:
   - Escolha **External** (para testes) ou **Internal** (para uso corporativo)
   - Preencha as informações básicas do app
   - Adicione os escopos necessários:
     - `userinfo.email`
     - `userinfo.profile`
     - `drive.file` (para backup)

4. Volte para criar o OAuth client ID:
   - **Application type**: Web application
   - **Name**: Finanças em Mãos (ou o nome que preferir)
   
5. Configure as **Authorized JavaScript origins**:
   ```
   http://localhost:3000
   http://localhost:3001
   https://seu-dominio.com (em produção)
   ```

6. Configure as **Authorized redirect URIs**:
   ```
   http://localhost:3000/api/auth/callback/google
   http://localhost:3001/api/auth/callback/google
   https://seu-dominio.com/api/auth/callback/google (em produção)
   ```

7. Clique em **CREATE**

### 4. Copiar as credenciais

Após criar, você verá:
- **Client ID**: algo como `123456789-abc123.apps.googleusercontent.com`
- **Client Secret**: algo como `GOCSPX-abc123xyz789`

### 5. Configurar variáveis de ambiente

Edite o arquivo `.env.local` e adicione:

```env
# Google OAuth
GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=seu-client-secret

# Para o frontend (Google Drive backup)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com
NEXT_PUBLIC_GOOGLE_API_KEY=sua-api-key (opcional)
```

### 6. Reiniciar o servidor

```bash
npm run dev
```

## Testando

1. Acesse http://localhost:3000/auth/signin
2. Você verá o botão **"Continuar com Google"**
3. Clique e faça login com sua conta Google
4. Na primeira vez, você verá o modal de boas-vindas
5. Escolha conectar ou pular o Google Drive

## Fluxo de Primeiro Login

Quando um usuário faz login pela primeira vez (seja com credenciais ou Google):

1. **Login bem-sucedido** → Sistema verifica se é primeiro acesso
2. **Modal de boas-vindas** → Oferece conectar Google Drive
3. **Duas opções**:
   - **Conectar Google Drive**: Redireciona para /settings
   - **Agora não**: Redireciona para /home

## Troubleshooting

### Erro: "redirect_uri_mismatch"
- Verifique se a URL de redirect está correta nas configurações do Google Cloud
- Certifique-se de incluir `/api/auth/callback/google` no final

### Botão do Google não aparece
- Verifique se `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` estão configurados
- Reinicie o servidor após adicionar as variáveis

### Modal não aparece após login
- Verifique os logs do console do navegador
- Certifique-se de que a API `/api/user/first-login` está funcionando

### Erro de permissões
- Verifique se as APIs necessárias estão habilitadas no Google Cloud
- Certifique-se de que os escopos estão configurados na tela de consentimento

## Produção

Para deploy em produção:

1. Adicione o domínio de produção nas **Authorized JavaScript origins**
2. Adicione `https://seu-dominio.com/api/auth/callback/google` nas **Authorized redirect URIs**
3. Configure as variáveis de ambiente no seu serviço de hosting (Vercel, Netlify, etc.)
4. Atualize `NEXTAUTH_URL` para o domínio de produção

## Segurança

- **Nunca** commite o arquivo `.env.local` no Git
- Mantenha o `Client Secret` seguro
- Use HTTPS em produção
- Revise periodicamente os usuários com acesso ao app no Google Cloud Console
