# 🔧 CORREÇÃO URGENTE: Google OAuth - invalid_client

## ❌ PROBLEMA IDENTIFICADO
**Erro:** `invalid_client (Unauthorized)` - Client Secret não corresponde ao Client ID

**Detalhes do erro:**
- Client ID: `207042846897-c611itcr6vpq7lk7oqu862ou4ienoubu.apps.googleusercontent.com`
- Client Secret: Não corresponde ao Client ID atual
- Status: Credenciais inválidas

## ✅ SOLUÇÃO: REGENERAR CREDENCIAIS

### 1️⃣ Acessar Google Cloud Console
```
https://console.cloud.google.com/apis/credentials
```

### 2️⃣ Regenerar Client Secret
1. Encontrar o Client ID: `207042846897-c611itcr6vpq7lk7oqu862ou4ienoubu.apps.googleusercontent.com`
2. Clicar no ícone ✏️ **Edit** (Editar)
3. Na seção **Client secrets**, clicar em **ADD SECRET**
4. **COPIAR** o novo Client Secret gerado
5. **DELETAR** o Client Secret antigo (opcional, mas recomendado)

### 3️⃣ Configurar URLs Autorizadas (se ainda não feito)

#### 📍 **Authorized JavaScript origins:**
```
https://financas-neon.vercel.app
```

#### 🔄 **Authorized redirect URIs:**
```
https://financas-neon.vercel.app/api/auth/callback/google
```

### 4️⃣ Atualizar Variáveis no Vercel
1. Acessar: https://vercel.com/chorstconsult-6872s-projects/financas-neon/settings/environment-variables
2. Encontrar `GOOGLE_CLIENT_SECRET`
3. Clicar em **Edit**
4. **COLAR** o novo Client Secret
5. Clicar em **Save**
6. **IMPORTANTE**: Fazer um novo deploy após salvar

### 5️⃣ Fazer Deploy
```bash
npx vercel --prod
```
**OU** no painel do Vercel: **Deployments** → **Redeploy**

### 6️⃣ Verificar Configuração
**Client ID:** `207042846897-fjn2at00nh2kduv7d4dm83elmevu9qor.apps.googleusercontent.com` ✅
**Client Secret:** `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` ✅
**NEXTAUTH_URL:** `https://financas-neon.vercel.app` ✅

## 🧪 TESTE APÓS CONFIGURAÇÃO:

### Método 1: Teste Direto
1. Aguardar 10 minutos após salvar no Google Console
2. Acessar: `https://financas-neon.vercel.app`
3. Fazer login normal
4. Ir para **Configurações** → **Conectar Google Drive**
5. Clicar em **"Fazer Login com o Google"**

### Método 2: Teste da URL de Callback
Testar diretamente a URL de callback:
```
https://financas-neon.vercel.app/api/auth/callback/google
```

## 📋 CHECKLIST DE VERIFICAÇÃO:
- [ ] URLs adicionadas no Google Console
- [ ] Configurações salvas
- [ ] Aguardado tempo de propagação (10 min)
- [ ] Testado login do Google
- [ ] Verificado se não há erros no console

## 🚨 SE AINDA NÃO FUNCIONAR:
1. Verificar se as URLs foram salvas corretamente
2. Aguardar mais tempo (até 1 hora)
3. Tentar limpar cache do navegador
4. Verificar se não há typos nas URLs

## 📞 SUPORTE:
Se o problema persistir, verificar:
- Console do navegador (F12) para erros JavaScript
- Logs do Vercel para erros do servidor
- Configurações do projeto no Google Cloud Console