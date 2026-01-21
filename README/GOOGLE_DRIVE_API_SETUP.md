# 🔧 Google Drive API Setup Guide

## ❌ PROBLEMA: Google Drive API não habilitada

Se você está vendo erros de CORS ou "API has not been used in project", siga este guia:

## ✅ SOLUÇÃO: Habilitar Google Drive API

### 1️⃣ Acessar Google Cloud Console
```
https://console.cloud.google.com/apis/library
```

### 2️⃣ Procurar pela Google Drive API
1. Na barra de pesquisa, digite: **"Google Drive API"**
2. Clique no resultado **"Google Drive API"**

### 3️⃣ Habilitar a API
1. Clique no botão **"ENABLE"** (Ativar)
2. Aguarde alguns minutos para a API ser habilitada

### 4️⃣ Verificar se foi habilitada
1. Acesse: https://console.cloud.google.com/apis/dashboard
2. Verifique se "Google Drive API" aparece na lista de APIs habilitadas

## 🧪 TESTAR APÓS CONFIGURAÇÃO

### Método 1: Teste no Sistema
1. Acesse: `https://financas-neon.vercel.app/settings`
2. Role até a seção **"Diagnóstico do Google OAuth"**
3. Clique em **"Executar Diagnóstico"**
4. Verifique se "Google Drive API" mostra status **OK**

### Método 2: Teste Direto da API
Acesse esta URL no navegador (substitua YOUR_API_KEY pela sua chave):
```
https://www.googleapis.com/drive/v3/about?fields=user&key=YOUR_API_KEY
```

Se funcionar, você verá dados do usuário. Se não funcionar, verá erro de API não habilitada.

## 📋 CHECKLIST DE VERIFICAÇÃO:
- [ ] Google Drive API habilitada no Google Cloud Console
- [ ] Aguardado tempo de propagação (5-10 minutos)
- [ ] Testado diagnóstico no sistema
- [ ] Verificado se não há erros de CORS no console do navegador

## 🚨 PROBLEMAS COMUNS:

### "API has not been used in project"
- **Solução**: Habilitar Google Drive API conforme passos acima

### "CORS policy blocked"
- **Causa**: Limitação do navegador em desenvolvimento
- **Solução**: Funciona normalmente em produção, em desenvolvimento o sistema usa armazenamento local

### "Invalid API Key"
- **Solução**: Verificar se NEXT_PUBLIC_GOOGLE_API_KEY está configurada corretamente

## 📞 SUPORTE:
Se o problema persistir após seguir todos os passos:
1. Verificar console do navegador (F12) para erros específicos
2. Verificar logs do Vercel para erros do servidor
3. Confirmar que todas as variáveis de ambiente estão configuradas

## 💡 NOTA IMPORTANTE:
O sistema funciona perfeitamente **sem** Google Drive. O backup na nuvem é uma funcionalidade adicional. Se houver problemas, o sistema automaticamente usa armazenamento local do navegador.