# Configuração Google OAuth para Produção

## Problema Identificado
O login com Google não está funcionando em produção porque a URL do Vercel não está autorizada no Google Console.

## URLs que precisam ser configuradas no Google Console:

### 1. Acessar Google Cloud Console
- Ir para: https://console.cloud.google.com/
- Selecionar o projeto: `financas-em-maos` (ou criar um novo)

### 2. Configurar OAuth 2.0
- Ir para: APIs & Services > Credentials
- Editar o OAuth 2.0 Client ID existente ou criar um novo

### 3. Adicionar URLs autorizadas:

**JavaScript origins:**
```
https://financas-neon-1ebs42xcn-chorstconsult-6872s-projects.vercel.app
```

**Authorized redirect URIs:**
```
https://financas-neon-1ebs42xcn-chorstconsult-6872s-projects.vercel.app/api/auth/callback/google
```

### 4. Variáveis de ambiente no Vercel:
```
GOOGLE_CLIENT_ID=207042846897-c611itcr6vpq7lk7oqu862ou4ienoubu.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=USyQP2DICrL6N1B+Ruq1+9bAKZ/3n+jWg7mNxl4dhKU
NEXTAUTH_URL=https://financas-neon-7zj3jbtdo-chorstconsult-6872s-projects.vercel.app
NEXTAUTH_SECRET=f5SPbas+2lBHoCeaoQo/RgmkyN8KAyEkQQfnrTACtJM=
```

### 5. Verificar se o domínio está verificado:
- Ir para: APIs & Services > Domain verification
- Adicionar o domínio do Vercel se necessário

## Passos para corrigir:

1. ✅ Adicionar botão Google na página de login (FEITO)
2. ✅ Corrigir variáveis de ambiente (FEITO)
3. ⏳ Configurar URLs no Google Console (PENDENTE)
4. ⏳ Fazer deploy das correções (PENDENTE)

## Teste após configuração:
1. Acessar: https://financas-neon-7zj3jbtdo-chorstconsult-6872s-projects.vercel.app/auth/signin
2. Clicar em "Continuar com Google"
3. Verificar se o login funciona corretamente