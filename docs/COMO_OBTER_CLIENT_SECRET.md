# 🔑 Como Obter o Google Client Secret

## ⚠️ PROBLEMA DETECTADO

Seu `.env.local` tem:
```bash
GOOGLE_CLIENT_SECRET=your-google-client-secret  # ❌ PLACEHOLDER
```

Você precisa substituir por um valor real que começa com `GOCSPX-`

---

## 📝 Passo a Passo (5 minutos)

### 1️⃣ Acessar Google Cloud Console

Abra no navegador:
```
https://console.cloud.google.com/apis/credentials
```

### 2️⃣ Localizar suas Credenciais OAuth

Na página de **Credenciais**, você verá uma lista. Procure por:

```
Nome: Finanças Zen Web Client (ou similar)
Tipo: ID do cliente OAuth 2.0
ID do cliente: 821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v.apps.googleusercontent.com
```

### 3️⃣ Clicar na Credencial

Clique no **nome** da credencial (não no ícone de lápis)

### 4️⃣ Copiar o Client Secret

Na página que abrir, você verá:

```
┌─────────────────────────────────────────────────┐
│ ID do cliente                                   │
│ 821215759239-quu004lb7km7g9t0vv3ngaqdaajm7... │
│                                                 │
│ Chave secreta do cliente                        │
│ GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxx  [📋 Copiar]   │
└─────────────────────────────────────────────────┘
```

Clique no ícone de **copiar** (📋) ao lado do Client Secret

### 5️⃣ Colar no .env.local

Abra o arquivo `.env.local` e substitua:

**ANTES:**
```bash
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

**DEPOIS:**
```bash
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxx
```

### 6️⃣ Salvar e Reiniciar

1. Salve o arquivo `.env.local`
2. Pare o servidor (Ctrl+C)
3. Reinicie: `npm run dev`

---

## ✅ Verificar se Funcionou

Execute o script de verificação:

```bash
node scripts/check-google-config.js
```

Deve mostrar:
```
✅ GOOGLE_CLIENT_SECRET
   OAuth Client Secret: GOCSPX-xxxxxxxx...
```

---

## 🆘 E se eu não encontrar o Client Secret?

### Opção 1: Criar Nova Credencial

Se você não conseguir encontrar o Client Secret original:

1. Vá em **Credenciais**
2. Clique em **+ CRIAR CREDENCIAIS**
3. Escolha **ID do cliente OAuth**
4. Tipo: **Aplicativo da Web**
5. Nome: **Finanças Zen Web Client 2**
6. **Origens JavaScript autorizadas**:
   ```
   http://localhost:3003
   http://localhost:3000
   ```
7. **URIs de redirecionamento autorizados**:
   ```
   http://localhost:3003
   http://localhost:3000
   ```
8. Clique em **CRIAR**
9. Copie o **Client ID** e **Client Secret**
10. Atualize AMBOS no `.env.local`

### Opção 2: Resetar Client Secret

1. Vá em **Credenciais**
2. Clique no nome da sua credencial OAuth
3. Clique em **REDEFINIR CHAVE SECRETA**
4. Confirme
5. Copie a nova chave secreta
6. Cole no `.env.local`

---

## 🎯 Formato Correto

O Client Secret deve ter este formato:

```
GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

- Começa com `GOCSPX-`
- Seguido de letras, números, hífens e underscores
- Aproximadamente 30-40 caracteres no total

---

## 🔍 Exemplo Completo do .env.local

```bash
# Google Drive & OAuth
NEXT_PUBLIC_GOOGLE_API_KEY=AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E
NEXT_PUBLIC_GOOGLE_CLIENT_ID=821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v.apps.googleusercontent.com
GOOGLE_CLIENT_ID=821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxx  # ✅ COLE AQUI
```

---

## 📞 Ainda com Problemas?

Se após seguir todos os passos ainda não funcionar:

1. Verifique se não há espaços extras antes/depois do valor
2. Certifique-se de que salvou o arquivo
3. Reinicie o servidor completamente
4. Limpe o cache: `rm -rf .next`
5. Execute: `node scripts/check-google-config.js`

---

**Última atualização**: 27/11/2025
