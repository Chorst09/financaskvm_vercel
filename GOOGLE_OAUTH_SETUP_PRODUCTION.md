# 🔧 CORREÇÃO URGENTE: Google OAuth - redirect_uri_mismatch

## ❌ PROBLEMA IDENTIFICADO
**Erro:** `redirect_uri_mismatch` - A URL de callback não está autorizada no Google Console

**Detalhes do erro:**
- URL tentada: `https://financas-neon.vercel.app/api/auth/callback/google`
- Status: Não autorizada no Google Cloud Console

## ✅ SOLUÇÃO PASSO A PASSO:

### 1️⃣ Acessar Google Cloud Console
```
https://console.cloud.google.com/
```

### 2️⃣ Navegar para Credenciais
1. No menu lateral: **APIs & Services** → **Credentials**
2. Procurar por: **OAuth 2.0 Client IDs**
3. Encontrar o Client ID: `207042846897-c611itcr6vpq7lk7oqu862ou4ienoubu.apps.googleusercontent.com`
4. Clicar no ícone ✏️ **Edit** (Editar)

### 3️⃣ Configurar URLs Autorizadas

#### 📍 **Authorized JavaScript origins:**
Adicionar estas URLs (uma por linha):
```
https://financas-neon.vercel.app
https://financas-neon-gt424lfbq-chorstconsult-6872s-projects.vercel.app
```

#### 🔄 **Authorized redirect URIs:**
Adicionar estas URLs (uma por linha):
```
https://financas-neon.vercel.app/api/auth/callback/google
https://financas-neon-gt424lfbq-chorstconsult-6872s-projects.vercel.app/api/auth/callback/google
```

### 4️⃣ Salvar e Aguardar
1. Clicar em **SAVE** no Google Console
2. ⏰ **Aguardar 5-10 minutos** para propagação das configurações
3. As mudanças podem demorar para fazer efeito

### 5️⃣ Verificar Configuração Atual
**Client ID:** `207042846897-c611itcr6vpq7lk7oqu862ou4ienoubu.apps.googleusercontent.com`
**Client Secret:** Configurado ✅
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