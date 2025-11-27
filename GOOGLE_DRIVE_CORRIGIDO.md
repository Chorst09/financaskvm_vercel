# ✅ Google Drive Login Corrigido

## O que foi feito

1. ✅ **Removido botão "Entrar com Google" das telas de login/signup**
   - O Google não é usado para autenticação de usuário
   - Apenas para backup opcional no Google Drive

2. ✅ **Ativado o hook `useDataBackup` na página de Configurações**
   - Antes estava comentado com valores hardcoded
   - Agora usa o provider real que já estava configurado

3. ✅ **Configuradas as variáveis de ambiente no `.env.local`**
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `NEXTAUTH_URL`
   - `NEXTAUTH_SECRET`

## Como funciona agora

### Fluxo de Login
1. Usuário faz login com **email/senha** (credenciais locais)
2. No primeiro login, aparece o **modal de boas-vindas**
3. No modal, pode escolher **conectar Google Drive** (opcional)
4. Se pular, pode conectar depois em **Configurações**

### Conectar Google Drive
1. Vá em **Configurações**
2. Na seção "Backup e Sincronização com Google Drive"
3. Clique em **"Entrar com Google"**
4. Autorize o acesso ao Google Drive
5. Seus dados serão salvos automaticamente na nuvem

## Verificar se está funcionando

### 1. Testar o sistema
```bash
npm run dev
```

### 2. Fazer login
- Acesse: http://localhost:3003/auth/signin
- Use: `admin@example.com` / `admin123`
- Ou crie um novo usuário

### 3. Conectar Google Drive
- Vá em **Configurações**
- Clique em **"Entrar com Google"**
- Autorize o acesso

### 4. Verificar se salvou
- Faça uma transação ou alteração
- Aguarde 2-3 segundos
- Deve aparecer "Último backup: [data/hora]"

## Possíveis erros

### "redirect_uri_mismatch"
**Causa**: URL não autorizada no Google Console

**Solução**: 
1. Acesse: https://console.cloud.google.com/apis/credentials
2. Encontre o OAuth Client ID
3. Adicione em **Authorized redirect URIs**:
   ```
   http://localhost:3003/api/auth/callback/google
   ```

### "Login não configurado"
**Causa**: Variáveis de ambiente não carregadas

**Solução**:
1. Verifique se `.env.local` tem as variáveis
2. Reinicie o servidor: `npm run dev`
3. Limpe o cache do navegador

### "PERMISSION_DENIED"
**Causa**: Usuário não autorizou os escopos necessários

**Solução**:
1. Clique em "Entrar com Google" novamente
2. Autorize todos os acessos solicitados
3. Se persistir, vá em https://myaccount.google.com/permissions
4. Remova o app e autorize novamente

## Estrutura do código

```
src/
├── hooks/
│   └── useDataBackup.ts          # Hook principal do Google Drive
├── lib/
│   └── google-drive-service.ts   # Serviço de integração
├── components/
│   ├── auth/
│   │   └── welcome-modal.tsx     # Modal de boas-vindas
│   └── layout/
│       └── client-providers.tsx  # Provider configurado aqui
└── app/
    ├── (protected)/
    │   └── settings/
    │       └── page.tsx           # Página de configurações (CORRIGIDA)
    └── auth/
        ├── signin/
        │   └── page.tsx           # Login (sem Google)
        └── signup/
            └── page.tsx           # Cadastro (sem Google)
```

## Comandos úteis

```bash
# Verificar configuração do Google
node scripts/check-google-config.js

# Resetar senha do admin
npm run reset-admin

# Criar novo admin
npm run create-admin

# Iniciar servidor
npm run dev
```

## Próximos passos

Se o login com Google ainda não funcionar:

1. Verifique o console do navegador (F12)
2. Procure por erros relacionados a "gapi" ou "google"
3. Verifique se as URLs no Google Console estão corretas
4. Teste em uma janela anônima (sem cache)
5. Verifique se o projeto no Google Cloud tem a API do Drive habilitada
