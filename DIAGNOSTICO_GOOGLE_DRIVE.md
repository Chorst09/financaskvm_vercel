# 🔍 Diagnóstico: Erro no Login do Google Drive

## Erros Identificados

### 1. Cross-Origin-Opener-Policy
```
Cross-Origin-Opener-Policy policy would block the window.opener call
```

**Causa**: Política de segurança do navegador bloqueando popups

**Status**: ✅ Headers CORS já configurados no `next.config.js`

### 2. ERR_BLOCKED_BY_CLIENT
```
Failed to load resource: net::ERR_BLOCKED_BY_CLIENT
```

**Causa**: Extensão do navegador (AdBlock, uBlock, etc) bloqueando Google APIs

**Solução**: 
1. Desabilite extensões de bloqueio de anúncios
2. Adicione `localhost:3003` à lista de sites permitidos
3. Teste em janela anônima

### 3. Google Drive não está configurado
```
Login failed: Error: Google Drive não está configurado
```

**Causa**: Variáveis de ambiente não carregadas ou Google Console não configurado

## Soluções Passo a Passo

### Solução 1: Verificar Extensões do Navegador

1. **Desabilite temporariamente**:
   - AdBlock
   - uBlock Origin
   - Privacy Badger
   - Qualquer extensão de privacidade

2. **Ou adicione exceção**:
   - Adicione `localhost:3003` à lista de sites permitidos
   - Adicione `*.googleapis.com` à lista permitida

3. **Teste em janela anônima**:
   - Ctrl+Shift+N (Chrome) ou Ctrl+Shift+P (Firefox)
   - Acesse: http://localhost:3003/settings
   - Tente fazer login com Google

### Solução 2: Verificar Google Console

1. **Acesse**: https://console.cloud.google.com/apis/credentials

2. **Encontre seu OAuth Client ID**: `821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v`

3. **Verifique "Authorized JavaScript origins"**:
   ```
   http://localhost:3003
   http://localhost:3000
   ```

4. **Verifique "Authorized redirect URIs"**:
   ```
   http://localhost:3003
   http://localhost:3000
   ```
   
   **IMPORTANTE**: 
   - Não adicione `/api/auth/callback/google` aqui!
   - Para Google Drive API, use apenas a origem (sem path)

5. **Salve as alterações** e aguarde 5 minutos para propagar

### Solução 3: Habilitar Google Drive API

1. **Acesse**: https://console.cloud.google.com/apis/library

2. **Procure por**: "Google Drive API"

3. **Clique em "ENABLE"** (Ativar)

4. **Aguarde** alguns minutos para a API ser ativada

### Solução 4: Verificar Variáveis de Ambiente

Execute no terminal:

```bash
node -e "console.log('API_KEY:', process.env.NEXT_PUBLIC_GOOGLE_API_KEY?.substring(0, 10) + '...'); console.log('CLIENT_ID:', process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.substring(0, 20) + '...');"
```

Ou verifique o arquivo `.env.local`:

```bash
cat .env.local | grep GOOGLE
```

Deve mostrar:
```
NEXT_PUBLIC_GOOGLE_API_KEY=AIzaSy...
NEXT_PUBLIC_GOOGLE_CLIENT_ID=821215759239-...
NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID=821215759239-...
GOOGLE_CLIENT_ID=821215759239-...
GOOGLE_CLIENT_SECRET=GOCSPX-...
```

### Solução 5: Limpar Cache e Reiniciar

```bash
# 1. Parar o servidor (Ctrl+C)

# 2. Limpar cache do Next.js
rm -rf .next

# 3. Reiniciar o servidor
npm run dev

# 4. Limpar cache do navegador
# Chrome: Ctrl+Shift+Delete > Limpar dados de navegação
# Ou use janela anônima
```

### Solução 6: Verificar Console do Navegador

1. Abra o DevTools (F12)
2. Vá na aba **Console**
3. Procure por:
   - ✅ "Google Drive conectado" (bom sinal)
   - ❌ Erros em vermelho
   - ⚠️ Avisos em amarelo

4. Copie os erros e verifique:
   - `redirect_uri_mismatch` → Problema no Google Console
   - `invalid_client` → CLIENT_ID incorreto
   - `API has not been used` → API não habilitada
   - `ERR_BLOCKED_BY_CLIENT` → Extensão bloqueando

## Teste Rápido

Execute este comando para testar a configuração:

```bash
node scripts/check-google-config.js
```

Deve mostrar:
```
✅ NEXT_PUBLIC_GOOGLE_API_KEY
✅ NEXT_PUBLIC_GOOGLE_CLIENT_ID
✅ GOOGLE_CLIENT_ID
✅ GOOGLE_CLIENT_SECRET
✅ Todas as configurações estão corretas!
```

## Configuração Correta do Google Console

### Para Google Drive API (Backup):

**Authorized JavaScript origins**:
```
http://localhost:3003
```

**Authorized redirect URIs**:
```
http://localhost:3003
```

### Para NextAuth (Login - se usar no futuro):

**Authorized redirect URIs**:
```
http://localhost:3003/api/auth/callback/google
```

## Ainda não funciona?

Se após todas as soluções ainda não funcionar:

1. **Verifique o erro específico** no console do navegador
2. **Tire um print** do erro completo
3. **Verifique** se o projeto no Google Cloud está ativo
4. **Teste** com outro navegador (Firefox, Edge)
5. **Verifique** se não há firewall bloqueando

## Comandos Úteis

```bash
# Ver logs detalhados do Next.js
npm run dev

# Verificar configuração do Google
node scripts/check-google-config.js

# Resetar admin
npm run reset-admin

# Limpar tudo e recomeçar
rm -rf .next node_modules
npm install
npm run dev
```

## Links Importantes

- **Google Cloud Console**: https://console.cloud.google.com/
- **Credentials**: https://console.cloud.google.com/apis/credentials
- **API Library**: https://console.cloud.google.com/apis/library
- **OAuth Consent**: https://console.cloud.google.com/apis/credentials/consent
