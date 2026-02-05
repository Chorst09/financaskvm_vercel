# 📝 Como Adicionar os 3 Secrets no GitHub

## Você está no lugar certo! ✅

Vejo que você já está em: `Settings > Secrets and variables > Actions`

## Passo a Passo:

### 1️⃣ Clique em "New repository secret"

Você verá um botão verde com esse texto. Clique nele.

### 2️⃣ Adicione o Primeiro Secret: `DEPLOY_HOST`

Na página que abrir:
- **Name**: `DEPLOY_HOST`
- **Value**: `72.60.195.200`
- Clique em **"Add secret"**

### 3️⃣ Adicione o Segundo Secret: `DEPLOY_USER`

Clique novamente em **"New repository secret"**
- **Name**: `DEPLOY_USER`
- **Value**: `root`
- Clique em **"Add secret"**

### 4️⃣ Adicione o Terceiro Secret: `DEPLOY_SSH_KEY`

Clique novamente em **"New repository secret"**
- **Name**: `DEPLOY_SSH_KEY`
- **Value**: Cole a chave SSH completa (veja abaixo)
- Clique em **"Add secret"**

## 🔑 Chave SSH para Copiar

Copie TUDO abaixo (de `-----BEGIN` até `-----END`):

```
-----BEGIN OPENSSH PRIVATE KEY-----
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
-----END OPENSSH PRIVATE KEY-----
```

## ✅ Resultado

Após adicionar os 3 secrets, você verá:

```
Repository secrets
✅ DEPLOY_HOST
✅ DEPLOY_USER
✅ DEPLOY_SSH_KEY
```

## 🎉 Pronto!

Agora o deploy automático está 100% configurado!

Faça um push para testar:
```bash
git add .
git commit -m "🧪 Teste deploy automático"
git push origin main
```

Monitore em: `https://github.com/Chorst09/financaskvm/actions`