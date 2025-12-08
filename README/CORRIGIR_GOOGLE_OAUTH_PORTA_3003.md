# 🔧 Corrigir Google OAuth para Porta 3003

## ❌ Problema

Você está recebendo o erro:
```
Erro 400: redirect_uri_mismatch
```

Isso acontece porque o Google OAuth está configurado para `http://localhost:3000`, mas sua aplicação está rodando na porta `3003`.

## ✅ Solução

### Passo 1: Atualizar .env.local (JÁ FEITO ✓)

O arquivo `.env.local` já foi atualizado para:
```env
NEXTAUTH_URL="http://localhost:3003"
```

### Passo 2: Atualizar Google Cloud Console

Você precisa adicionar as URLs da porta 3003 no Google Cloud Console:

1. **Acesse:** https://console.cloud.google.com/apis/credentials

2. **Encontre suas credenciais OAuth 2.0:**
   - Procure por: `207042846897-c611itcr6vpq7lk7oqu862ou4ienoubu.apps.googleusercontent.com`
   - Clique no nome da credencial para editar

3. **Adicione as seguintes URLs:**

   **Em "Origens JavaScript autorizadas":**
   ```
   http://localhost:3003
   ```

   **Em "URIs de redirecionamento autorizados":**
   ```
   http://localhost:3003/api/auth/callback/google
   ```

4. **Clique em "SALVAR"**

### Passo 3: Reiniciar o Servidor

Após salvar no Google Cloud Console:

```bash
# Parar o servidor (Ctrl+C)
# Iniciar novamente
npm run dev
```

## 📋 URLs Completas para Configurar

### Origens JavaScript autorizadas:
- ✅ `http://localhost:3000` (manter para compatibilidade)
- ✅ `http://localhost:3003` (ADICIONAR)
- ✅ Sua URL de produção (se tiver)

### URIs de redirecionamento autorizados:
- ✅ `http://localhost:3000/api/auth/callback/google` (manter)
- ✅ `http://localhost:3003/api/auth/callback/google` (ADICIONAR)
- ✅ `https://seu-dominio.vercel.app/api/auth/callback/google` (produção)

## 🎯 Verificação

Após configurar, teste o login:

1. Acesse: http://localhost:3003
2. Faça login
3. Clique em "Conectar com Google" no modal de boas-vindas
4. O popup do Google deve abrir sem erros

## 💡 Dica

Se você quiser usar sempre a porta 3000 (padrão do Next.js), você pode:

1. Mudar o script no `package.json`:
   ```json
   "dev": "next dev"
   ```
   (remover o `-p 3003`)

2. Reverter o `.env.local`:
   ```env
   NEXTAUTH_URL="http://localhost:3000"
   ```

## 🆘 Ainda com Problemas?

Se o erro persistir:

1. **Limpe o cache do navegador** (Ctrl+Shift+Delete)
2. **Tente em uma aba anônima**
3. **Verifique se salvou as alterações no Google Cloud Console**
4. **Aguarde 1-2 minutos** (as alterações podem demorar para propagar)

## 📸 Screenshot da Configuração Correta

No Google Cloud Console, deve ficar assim:

```
Origens JavaScript autorizadas:
  http://localhost:3000
  http://localhost:3003
  https://financas-neon.vercel.app (se tiver)

URIs de redirecionamento autorizados:
  http://localhost:3000/api/auth/callback/google
  http://localhost:3003/api/auth/callback/google
  https://financas-neon.vercel.app/api/auth/callback/google (se tiver)
```

---

**Última atualização:** Dezembro 2024
