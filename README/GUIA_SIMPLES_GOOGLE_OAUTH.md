# Guia Simples: Resolver Erro de Permissão do Google

## 🎯 Solução Mais Fácil: Adicionar seu Email como Test User

Você está na tela certa! Agora siga estes passos:

### Passo 1: Encontrar "Test users"

Na página que você está vendo (OAuth Consent Screen):

1. **Role a página para baixo** até encontrar a seção **"Test users"**
2. Você verá uma lista (pode estar vazia)
3. Procure por um botão **"+ ADD USERS"** ou **"+ ADICIONAR USUÁRIOS"**

### Passo 2: Adicionar seu Email

1. Clique em **"+ ADD USERS"**
2. Digite seu email (o mesmo que você usa para fazer login)
3. Clique em **"SAVE"** ou **"SALVAR"**

### Passo 3: Testar

1. Abra o navegador em **modo anônimo** (Ctrl+Shift+N)
2. Acesse: http://localhost:3003/auth/signin
3. Clique em "Continuar com Google"
4. Faça login com o email que você adicionou
5. Deve funcionar! ✅

---

## 🔄 Alternativa: Publicar o App (Remove a necessidade de Test Users)

Se você não encontrar "Test users" ou quiser que qualquer pessoa possa fazer login:

### Na página OAuth Consent Screen:

1. Procure pelo **status do app** no topo (deve estar escrito "Testing")
2. Procure por um botão **"PUBLISH APP"** ou **"PUBLICAR APP"**
3. Clique nele
4. Confirme a publicação

**Atenção:** Isso permite que qualquer pessoa com conta Google faça login. Para um app pessoal/teste, é melhor usar Test Users.

---

## 📸 O que Procurar na Tela

Na página "OAuth Consent Screen", você deve ver:

```
┌─────────────────────────────────────┐
│ OAuth Consent Screen                │
├─────────────────────────────────────┤
│                                     │
│ Publishing status: Testing          │
│                                     │
│ [Informações do App]                │
│                                     │
│ [Escopos]                          │
│                                     │
│ Test users                         │
│ ┌─────────────────────────────┐   │
│ │ + ADD USERS                 │   │
│ └─────────────────────────────┘   │
│                                     │
│ [Lista de emails]                  │
│                                     │
└─────────────────────────────────────┘
```

---

## ❓ Ainda Não Encontrou?

### Tente este caminho:

1. No menu lateral esquerdo, clique em **"Público-alvo"** (ou "Audience")
2. Ou clique em **"Branding"**
3. Role a página até o final
4. Procure por **"Test users"**

### Ou use o link direto:

Copie e cole no navegador (substitua `SEU_PROJETO` pelo nome do seu projeto):

```
https://console.cloud.google.com/apis/credentials/consent?project=SEU_PROJETO
```

---

## 🚀 Depois de Adicionar o Email

1. **Limpe o cache do navegador**:
   - Pressione F12
   - Vá em "Application" > "Clear storage"
   - Clique em "Clear site data"

2. **Teste em modo anônimo**:
   - Ctrl+Shift+N (Windows/Linux)
   - Cmd+Shift+N (Mac)

3. **Acesse**: http://localhost:3003/auth/signin

4. **Clique em "Continuar com Google"**

5. **Faça login** com o email que você adicionou

---

## ✅ Como Saber se Funcionou

Você deve ver:

1. Tela de login do Google ✅
2. Tela pedindo permissões (email, profile) ✅
3. Redirecionamento para o app ✅
4. Modal de boas-vindas (se for primeiro login) ✅

---

## 🆘 Se Ainda Não Funcionar

Execute este comando para verificar a configuração:

```bash
npm run test-google-oauth
```

E me envie o resultado. Também tire um print da tela do Google Cloud Console mostrando a seção "Test users".

---

## 📝 Resumo Rápido

1. ✅ Variáveis de ambiente configuradas (já verificamos)
2. ⏳ Adicionar seu email em "Test users" (você precisa fazer)
3. ⏳ Testar em modo anônimo

Você está quase lá! Só falta adicionar o email como test user.
