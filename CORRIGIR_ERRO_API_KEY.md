# 🔧 Corrigir Erro: API Key e Client ID de Projetos Diferentes

## Erro Atual
```
400 INVALID_ARGUMENT: The API Key and the authentication credential are from different projects.
```

## Causa
O `NEXT_PUBLIC_GOOGLE_API_KEY` e o `GOOGLE_CLIENT_ID` são de projetos diferentes no Google Cloud Console.

## Solução: Usar o Mesmo Projeto

### Passo 1: Identificar o Projeto do Client ID

1. Acesse: https://console.cloud.google.com/apis/credentials

2. Procure pelo Client ID: `821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v`

3. Anote o **nome do projeto** onde ele está

### Passo 2: Criar/Obter API Key no Mesmo Projeto

1. **No mesmo projeto** onde está o Client ID, clique em **"+ CREATE CREDENTIALS"**

2. Selecione **"API key"**

3. Uma nova API Key será criada. Copie-a!

4. (Opcional) Clique em **"RESTRICT KEY"** para configurar:
   - **Application restrictions**: HTTP referrers
   - **Website restrictions**: 
     - `http://localhost:3003/*`
     - `http://localhost:3000/*`
   - **API restrictions**: Restrict key
   - **Select APIs**:
     - Google Drive API
     - Google Maps JavaScript API (se usar mapas)

5. Clique em **"SAVE"**

### Passo 3: Atualizar .env.local

Substitua a API Key antiga pela nova no arquivo `.env.local`:

```env
# Use a MESMA API Key para ambos (do mesmo projeto do Client ID)
NEXT_PUBLIC_GOOGLE_API_KEY=SUA_NOVA_API_KEY_AQUI
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=SUA_NOVA_API_KEY_AQUI
```

### Passo 4: Habilitar APIs Necessárias

No mesmo projeto, habilite estas APIs:

1. Acesse: https://console.cloud.google.com/apis/library

2. Procure e habilite:
   - ✅ **Google Drive API**
   - ✅ **Google Maps JavaScript API** (se usar mapas)
   - ✅ **Google People API** (para perfil do usuário)

### Passo 5: Configurar OAuth Consent Screen

1. Acesse: https://console.cloud.google.com/apis/credentials/consent

2. Configure:
   - **User Type**: External (para testes) ou Internal (se tiver Google Workspace)
   - **App name**: Finanças Zen
   - **User support email**: seu email
   - **Developer contact**: seu email

3. Em **Scopes**, adicione:
   - `.../auth/drive.appdata`
   - `.../auth/userinfo.email`
   - `.../auth/userinfo.profile`

4. Em **Test users** (se External), adicione seu email

### Passo 6: Configurar OAuth Client ID

1. Edite o Client ID: `821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v`

2. Configure:

**Authorized JavaScript origins**:
```
http://localhost:3003
http://localhost:3000
```

**Authorized redirect URIs**:
```
http://localhost:3003
http://localhost:3000
```

**IMPORTANTE**: Para Google Drive API, NÃO adicione `/api/auth/callback/google`

### Passo 7: Reiniciar e Testar

```bash
# 1. Parar o servidor (Ctrl+C)

# 2. Limpar cache
rm -rf .next

# 3. Reiniciar
npm run dev

# 4. Testar
# Acesse: http://localhost:3003/settings
# Clique em "Entrar com Google"
```

## Verificar Configuração

Execute este comando para verificar:

```bash
node scripts/check-google-config.js
```

## Estrutura Correta do .env.local

```env
# NextAuth Google Provider (mesmo projeto)
GOOGLE_CLIENT_ID=821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
NEXTAUTH_URL=http://localhost:3003
NEXTAUTH_SECRET=USyQP2DICrL6N1B+Ruq1+9bAKZ/3n+jWg7mNxl4dhKU=

# Google Drive API (mesma API Key do mesmo projeto)
NEXT_PUBLIC_GOOGLE_API_KEY=SUA_API_KEY_DO_MESMO_PROJETO
NEXT_PUBLIC_GOOGLE_CLIENT_ID=821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v.apps.googleusercontent.com

# Google Maps (pode ser a mesma API Key)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=SUA_API_KEY_DO_MESMO_PROJETO
```

## Resumo

✅ **Todas as credenciais devem ser do MESMO projeto no Google Cloud**

- API Key → Projeto X
- Client ID → Projeto X
- Client Secret → Projeto X

❌ **NÃO misture credenciais de projetos diferentes**

## Ainda com Erro?

Se ainda der erro após seguir todos os passos:

1. **Aguarde 5-10 minutos** para as alterações propagarem
2. **Limpe o cache do navegador** ou use janela anônima
3. **Verifique** se todas as APIs estão habilitadas no projeto
4. **Confirme** que o Client ID e API Key são do mesmo projeto
5. **Teste** em outro navegador

## Links Úteis

- **Credentials**: https://console.cloud.google.com/apis/credentials
- **API Library**: https://console.cloud.google.com/apis/library
- **OAuth Consent**: https://console.cloud.google.com/apis/credentials/consent
