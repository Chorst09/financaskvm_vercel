# 🚀 Configurar GitHub Actions para Deploy Automático

## ⚡ Configuração Rápida (5 minutos)

### Passo 1: Obter a Chave SSH

Execute no seu terminal:

```bash
cat ~/.ssh/id_rsa
```

Se não tiver chave SSH, gere uma:

```bash
ssh-keygen -t rsa -b 4096 -C "seu-email@exemplo.com"
cat ~/.ssh/id_rsa
```

### Passo 2: Copiar a Chave Completa

Copie **TODO** o conteúdo da chave (incluindo `-----BEGIN` e `-----END`):

```
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAlwAAAAdzc2gtcn
...
-----END OPENSSH PRIVATE KEY-----
```

### Passo 3: Adicionar Secrets no GitHub

1. Acesse: `https://github.com/Chorst09/financaskvm/settings/secrets/actions`
2. Clique em **"New repository secret"**

#### Secret 1: `DEPLOY_HOST`
- **Name**: `DEPLOY_HOST`
- **Value**: `72.60.195.200`
- Clique em **"Add secret"**

#### Secret 2: `DEPLOY_USER`
- **Name**: `DEPLOY_USER`
- **Value**: `root`
- Clique em **"Add secret"**

#### Secret 3: `DEPLOY_SSH_KEY`
- **Name**: `DEPLOY_SSH_KEY`
- **Value**: Cole a chave SSH completa (de `-----BEGIN` até `-----END`)
- Clique em **"Add secret"**

### Passo 4: Testar Deploy Automático

Faça um push para testar:

```bash
echo "# Teste GitHub Actions" > teste-github-actions.md
git add .
git commit -m "🧪 Teste GitHub Actions"
git push origin main
```

### Passo 5: Monitorar Deploy

1. Acesse: `https://github.com/Chorst09/financaskvm/actions`
2. Procure pelo workflow "Deploy to KVM Hostinger"
3. Verifique se passou ✅ ou falhou ❌

## ✅ Pronto!

Agora a cada push no GitHub, o deploy será automático! 🎉

## 🔍 Se Algo Não Funcionar

### Erro: "missing server host"
- Verifique se os secrets estão configurados corretamente
- Certifique-se de que a chave SSH está completa

### Erro: "Permission denied"
- Verifique se a chave SSH pública está no servidor:
  ```bash
  ssh root@72.60.195.200 'cat ~/.ssh/authorized_keys | grep "$(cat ~/.ssh/id_rsa.pub)"'
  ```

### Deploy não inicia
- Verifique os logs do GitHub Actions
- Clique no workflow e veja o erro específico

## 📋 Checklist

- ✅ Chave SSH gerada
- ✅ Secret `DEPLOY_HOST` configurado
- ✅ Secret `DEPLOY_USER` configurado
- ✅ Secret `DEPLOY_SSH_KEY` configurado
- ✅ Push realizado
- ✅ GitHub Actions acionado

## 🎯 Resultado Final

Após configurar, cada push no GitHub acionará automaticamente:
1. ✅ GitHub Actions workflow
2. ✅ SSH para o servidor
3. ✅ Git pull
4. ✅ npm install
5. ✅ npm run build
6. ✅ pm2 restart
7. ✅ Aplicação atualizada!