# 🔐 Configurar GitHub Secrets para Deploy Automático

## ⚡ Configuração Rápida

Para ativar o deploy automático via GitHub Actions, você precisa configurar 3 secrets:

### 1. Acesse as Configurações

Vá para: `https://github.com/Chorst09/financaskvm/settings/secrets/actions`

### 2. Adicione os Secrets

Clique em **"New repository secret"** para cada um:

#### Secret 1: `KVM_HOST`
- **Name**: `KVM_HOST`
- **Value**: `72.60.195.200`

#### Secret 2: `KVM_USER`
- **Name**: `KVM_USER`
- **Value**: `root`

#### Secret 3: `KVM_SSH_KEY`
- **Name**: `KVM_SSH_KEY`
- **Value**: Sua chave SSH privada

### 3. Como obter a chave SSH

Execute no seu terminal:

```bash
cat ~/.ssh/id_rsa
```

Copie **TODO** o conteúdo (incluindo as linhas `-----BEGIN` e `-----END`) e cole no secret `KVM_SSH_KEY`.

**Exemplo do que copiar:**
```
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAlwAAAAdzc2gtcn
NhAAAAAwEAAQAAAIEA1234567890abcdef...
...
-----END OPENSSH PRIVATE KEY-----
```

### 4. Testar Deploy Automático

Após configurar os secrets, faça qualquer mudança e push:

```bash
git add .
git commit -m "Teste deploy automático"
git push origin main
```

### 5. Monitorar Deploy

- **GitHub Actions**: `https://github.com/Chorst09/financaskvm/actions`
- **Aplicação**: `http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io`

## ✅ Pronto!

Agora a cada push no GitHub, sua aplicação será automaticamente deployada no servidor KVM!

## 🚨 Se não tiver chave SSH

Se o comando `cat ~/.ssh/id_rsa` não funcionar, gere uma nova chave:

```bash
# Gerar nova chave SSH
ssh-keygen -t rsa -b 4096 -C "seu-email@exemplo.com"

# Copiar chave pública para o servidor
ssh-copy-id root@72.60.195.200

# Copiar chave privada para o GitHub
cat ~/.ssh/id_rsa
```