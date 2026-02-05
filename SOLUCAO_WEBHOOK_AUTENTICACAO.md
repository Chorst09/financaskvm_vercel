# 🔐 Solução: Webhook com Autenticação

## ❌ Problema Identificado

O webhook do Coolify retorna **HTTP 401 (Unauthenticated)** porque:
- O endpoint `/api/v1/deploy` requer autenticação
- Não há um token público configurado
- O GitHub não consegue se autenticar

## ✅ Solução: Deploy via SSH + GitHub Actions

Vamos usar o GitHub Actions com SSH para fazer deploy automático, que é mais confiável.

### Passo 1: Gerar Chave SSH (se não tiver)

```bash
# Verificar se já tem chave
ls ~/.ssh/id_rsa

# Se não tiver, gerar
ssh-keygen -t rsa -b 4096 -C "seu-email@exemplo.com"
```

### Passo 2: Copiar Chave Pública para o Servidor

```bash
# Copiar chave pública
ssh-copy-id root@72.60.195.200

# Ou manualmente
cat ~/.ssh/id_rsa.pub | ssh root@72.60.195.200 'cat >> ~/.ssh/authorized_keys'
```

### Passo 3: Configurar Secrets no GitHub

1. Acesse: `https://github.com/Chorst09/financaskvm/settings/secrets/actions`
2. Adicione os secrets:

   - **`DEPLOY_HOST`**: `72.60.195.200`
   - **`DEPLOY_USER`**: `root`
   - **`DEPLOY_SSH_KEY`**: Conteúdo de `~/.ssh/id_rsa`

### Passo 4: Ativar GitHub Actions

O arquivo `.github/workflows/deploy-kvm.yml` já está criado. Basta ativar:

```bash
# Editar o arquivo
nano .github/workflows/deploy-kvm.yml

# Descomente a linha:
# on:
#   push:
#     branches: [main]
```

### Passo 5: Testar

```bash
git add .
git commit -m "Ativar GitHub Actions"
git push origin main
```

## 🔄 Alternativa: Deploy Manual Rápido

Se não quiser configurar GitHub Actions, use o script:

```bash
bash force-coolify-deploy.sh
```

## 📊 Comparação

| Método | Automático | Confiabilidade | Complexidade |
|--------|-----------|----------------|--------------|
| **Webhook Coolify** | ✅ | ⚠️ Requer auth | Fácil |
| **GitHub Actions** | ✅ | ✅ Alta | Médio |
| **Script Manual** | ❌ | ✅ Alta | Fácil |

## 🎯 Recomendação

Use **GitHub Actions** - é mais confiável e automático!