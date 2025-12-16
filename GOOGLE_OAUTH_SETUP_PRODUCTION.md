# 🔧 CORREÇÃO URGENTE: Google OAuth

## ❌ PROBLEMA ATUAL
**Erro:** `redirect_uri_mismatch` - A URL não está autorizada no Google Console

## ✅ SOLUÇÃO: Configurar URLs no Google Console

**IMPORTANTE:** Você precisa acessar o Google Cloud Console e adicionar as URLs corretas.

## 🚀 PASSOS PARA CORRIGIR:

### 1️⃣ Acessar Google Cloud Console
```
https://console.cloud.google.com/
```

### 2️⃣ Ir para Credenciais
- Menu: **APIs & Services** > **Credentials**
- Encontrar: **OAuth 2.0 Client IDs**
- Clicar em ✏️ **Editar** no Client ID existente

### 3️⃣ Adicionar URLs Autorizadas:

#### 📍 **Authorized JavaScript origins:**
```
https://financas-neon.vercel.app
```

#### 🔄 **Authorized redirect URIs:**
```
https://financas-neon.vercel.app/api/auth/callback/google
```

### 4️⃣ Salvar Configurações
- Clicar em **SAVE** no Google Console
- Aguardar alguns minutos para propagação

## ✅ STATUS ATUAL:
- ✅ Variáveis de ambiente configuradas no Vercel
- ✅ NextAuth configurado corretamente  
- ✅ Deploy realizado com URL estável
- ⏳ **PENDENTE: Configurar URLs no Google Console**

## 🧪 TESTE APÓS CONFIGURAÇÃO:
1. Acessar: `https://financas-neon.vercel.app/auth/signin`
2. Clicar em **"Continuar com Google"**
3. Verificar se o login funciona

## 📋 CREDENCIAIS ATUAIS:
```
Client ID: 207042846897-c611itcr6vpq7lk7oqu862ou4ienoubu.apps.googleusercontent.com
URL Principal: https://financas-neon.vercel.app
Callback: https://financas-neon.vercel.app/api/auth/callback/google
```