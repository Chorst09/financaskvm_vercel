# 🧪 Teste do Google Drive - Passo a Passo

## Status Atual
✅ Servidor rodando em: http://localhost:3003
✅ API Key configurada: `AIzaSyBawqFS8_gnCd9dr3eAhSro2elNUQOV5tM`
✅ Client ID configurado: `821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v`
⚠️  Possível problema: API Key pode ser de projeto diferente

## Teste 1: Login no Sistema

1. Acesse: http://localhost:3003/auth/signin
2. Faça login com:
   - Email: `admin@example.com`
   - Senha: `admin123`
3. Deve aparecer o modal de boas-vindas (primeiro login)
4. Clique em "Agora não" para pular o Google Drive

## Teste 2: Conectar Google Drive

1. Vá em: http://localhost:3003/settings
2. Role até "Backup e Sincronização com Google Drive"
3. Clique em **"Entrar com Google"**
4. Observe o console do navegador (F12)

### Resultado Esperado ✅
- Popup do Google abre
- Você autoriza o acesso
- Aparece: "Google Drive conectado"
- Mostra seu nome e email

### Possíveis Erros ❌

#### Erro 1: "400 INVALID_ARGUMENT"
```
The API Key and the authentication credential are from different projects
```

**Causa**: A API Key `AIzaSyBawqFS8_gnCd9dr3eAhSro2elNUQOV5tM` é de um projeto diferente do Client ID

**Solução**:
1. Acesse: https://console.cloud.google.com/apis/credentials
2. Selecione o projeto **GestaoFinkBK**
3. Crie uma NOVA API Key
4. Cole no `.env.local` em `NEXT_PUBLIC_GOOGLE_API_KEY`
5. Reinicie: `npm run dev`

#### Erro 2: "redirect_uri_mismatch"
```
Error 400: redirect_uri_mismatch
```

**Solução**:
1. Acesse: https://console.cloud.google.com/apis/credentials
2. Edite o Client ID
3. Adicione em **Authorized JavaScript origins**:
   ```
   http://localhost:3003
   ```
4. Adicione em **Authorized redirect URIs**:
   ```
   http://localhost:3003
   ```
5. Salve e aguarde 5 minutos

#### Erro 3: "access_denied"
```
Error: access_denied
```

**Solução**:
1. Acesse: https://console.cloud.google.com/apis/credentials/consent
2. Em **Test users**, adicione seu email do Google
3. Ou publique o app (mude de Testing para Production)

#### Erro 4: "API has not been used"
```
API has not been used in project before or it is disabled
```

**Solução**:
1. Acesse: https://console.cloud.google.com/apis/library
2. Selecione projeto **GestaoFinkBK**
3. Procure e habilite:
   - Google Drive API
   - Google People API

## Teste 3: Verificar Backup

Se o login funcionou:

1. Faça uma alteração (ex: adicione uma transação)
2. Aguarde 2-3 segundos
3. Deve aparecer: "Último backup: [data/hora]"
4. Verifique no Google Drive:
   - Acesse: https://drive.google.com/drive/u/0/appdata
   - Deve ter um arquivo `financas-zen-backup.json`

## Comandos Úteis

```bash
# Ver logs do servidor
# (já está rodando)

# Verificar configuração
node scripts/check-google-project.js

# Resetar admin
npm run reset-admin

# Limpar cache e reiniciar
rm -rf .next && npm run dev
```

## Debug no Console do Navegador

Abra o DevTools (F12) e procure por:

✅ **Mensagens de sucesso**:
```
✅ Google Drive conectado
Google Drive API initialized
```

❌ **Mensagens de erro**:
```
❌ 400 INVALID_ARGUMENT
❌ redirect_uri_mismatch
❌ access_denied
❌ API has not been used
```

## Próximos Passos

### Se funcionar ✅
- Parabéns! O Google Drive está configurado
- Seus dados serão salvos automaticamente
- Você pode fazer backup manual em Configurações

### Se der erro 400 INVALID_ARGUMENT ❌
- A API Key é de projeto diferente
- Você PRECISA criar uma nova API Key no projeto GestaoFinkBK
- Não há outra solução

### Se der outro erro ❌
- Copie o erro completo do console
- Verifique a seção "Possíveis Erros" acima
- Siga as instruções específicas para cada erro

## Teste Agora!

1. Acesse: http://localhost:3003/settings
2. Clique em "Entrar com Google"
3. Observe o que acontece
4. Me avise o resultado!
