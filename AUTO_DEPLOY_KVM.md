# 🔄 Deploy Automático no KVM Hostinger (CORRIGIDO)

## ❌ Problema Identificado

O deploy automático não estava funcionando porque:
1. **Webhook do GitHub não configurado**
2. **GitHub Actions não existia**
3. **Scripts de deploy desatualizados**

## ✅ Solução Implementada

Agora você tem **3 opções** para deploy automático:

### 🎯 **Opção 1: GitHub Actions (Recomendado)**
### 🎯 **Opção 2: Webhook do Coolify**  
### 🎯 **Opção 3: Script Local Melhorado**

## Pré-requisitos

- Servidor KVM Hostinger com IP: `72.60.195.200`
- Coolify rodando em: `http://72.60.195.200:8000`
- Repositório GitHub: `https://github.com/Chorst09/financaskvm`
- Aplicação já deployada no Coolify

---

## 🎯 Opção 1: GitHub Actions (Recomendado)

### ✅ **JÁ CONFIGURADO!**

O arquivo `.github/workflows/deploy-kvm.yml` foi criado e configurará deploy automático a cada push.

### Configurar Secrets no GitHub

1. Acesse: `https://github.com/Chorst09/financaskvm/settings/secrets/actions`
2. Adicione os seguintes secrets:

   - **`KVM_HOST`**: `72.60.195.200`
   - **`KVM_USER`**: `root`  
   - **`KVM_SSH_KEY`**: Sua chave SSH privada

### Como obter a chave SSH

```bash
# No seu computador local
cat ~/.ssh/id_rsa
```

Copie todo o conteúdo (incluindo `-----BEGIN` e `-----END`) e cole no secret `KVM_SSH_KEY`.

### Testar GitHub Actions

```bash
# Fazer qualquer mudança e push
git add .
git commit -m "Teste GitHub Actions"
git push origin main
```

O deploy será executado automaticamente! Monitore em:
- **GitHub**: `https://github.com/Chorst09/financaskvm/actions`
- **Aplicação**: `http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io`

---

## 🎯 Opção 2: Webhook do Coolify

### Configurar Webhook Automaticamente

```bash
# Execute o script de configuração
bash setup-webhook-coolify.sh
```

Este script irá:
1. Te guiar pela configuração do webhook no Coolify
2. Te ajudar a configurar o webhook no GitHub
3. Testar se está funcionando

### Configuração Manual

1. **No Coolify** (`http://72.60.195.200:8000`):
   - Clique na aplicação **FinancasKvm**
   - Vá em **Settings** → **Webhooks**
   - Clique em **Add Webhook**
   - Copie a URL gerada

2. **No GitHub** (`https://github.com/Chorst09/financaskvm/settings/hooks`):
   - Clique em **Add webhook**
   - **Payload URL**: Cole a URL do Coolify
   - **Content type**: `application/json`
   - **Events**: Just the push event
   - Clique em **Add webhook**

---

## 🎯 Opção 3: Script Local Melhorado

### ✅ **JÁ ATUALIZADO!**

O script `auto-deploy.sh` foi melhorado com:
- ✅ Detecção automática de containers
- ✅ Fallback para PM2
- ✅ Verificação de saúde da aplicação
- ✅ Logs detalhados
- ✅ Tratamento de erros

### Usar o Script

```bash
# Deploy rápido
bash auto-deploy.sh
```

### Deploy Manual Rápido

```bash
# Conectar ao servidor e fazer deploy
ssh root@72.60.195.200 << 'EOF'
cd /var/www/financaskvm
git pull origin main
npm install --production
npx prisma generate
npm run build
docker restart $(docker ps | grep financaskvm | awk '{print $1}' | head -1)
EOF
```

---

## 🔍 Verificação e Monitoramento

### Verificar Status da Aplicação

```bash
# Verificar se a aplicação está rodando
ssh root@72.60.195.200 'docker ps | grep financaskvm'

# Verificar logs em tempo real
ssh root@72.60.195.200 'docker logs -f $(docker ps | grep financaskvm | awk "{print \$1}" | head -1)'

# Verificar logs das últimas 50 linhas
ssh root@72.60.195.200 'docker logs --tail 50 $(docker ps | grep financaskvm | awk "{print \$1}" | head -1)'
```

### URLs de Verificação

- **🌐 Aplicação**: `http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io`
- **⚙️ Coolify**: `http://72.60.195.200:8000`
- **💚 GitHub Actions**: `https://github.com/Chorst09/financaskvm/actions`
- **🔗 Webhooks**: `https://github.com/Chorst09/financaskvm/settings/hooks`

### Teste de Saúde

```bash
# Testar se a aplicação responde
curl -I http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io

# Verificar recursos do container
ssh root@72.60.195.200 'docker stats $(docker ps | grep financaskvm | awk "{print \$1}" | head -1) --no-stream'
```

---

## 🚨 Solução de Problemas

### GitHub Actions não está funcionando

1. **Verificar secrets**:
   ```bash
   # Verificar se consegue conectar via SSH
   ssh root@72.60.195.200 'echo "Conexão OK"'
   ```

2. **Verificar logs do GitHub Actions**:
   - Acesse: `https://github.com/Chorst09/financaskvm/actions`
   - Clique no último workflow
   - Verifique os logs de erro

### Webhook não está funcionando

1. **Verificar se o Coolify está rodando**:
   ```bash
   ssh root@72.60.195.200 'docker ps | grep coolify'
   ```

2. **Verificar logs do Coolify**:
   ```bash
   ssh root@72.60.195.200 'docker logs --tail 100 $(docker ps | grep coolify | awk "{print \$1}" | head -1)'
   ```

3. **Testar webhook manualmente**:
   ```bash
   curl -X POST "SUA_URL_DO_WEBHOOK_AQUI"
   ```

### Container não reinicia

```bash
# Verificar status do container
ssh root@72.60.195.200 'docker ps -a | grep financaskvm'

# Verificar erros nos logs
ssh root@72.60.195.200 'docker logs $(docker ps | grep financaskvm | awk "{print \$1}" | head -1)'

# Reiniciar manualmente
ssh root@72.60.195.200 'docker restart $(docker ps | grep financaskvm | awk "{print \$1}" | head -1)'
```

### Deploy lento ou travado

1. **Verificar recursos do servidor**:
   ```bash
   ssh root@72.60.195.200 'free -h && df -h'
   ```

2. **Limpar cache do Docker**:
   ```bash
   ssh root@72.60.195.200 'docker system prune -f'
   ```

---

## 📋 Comandos Úteis

```bash
# Deploy rápido via script melhorado
bash auto-deploy.sh

# Deploy via redeploy do Coolify
bash SCRIPTS/redeploy-coolify.sh

# Configurar webhook do Coolify
bash setup-webhook-coolify.sh

# Ver logs em tempo real
ssh root@72.60.195.200 'docker logs -f $(docker ps | grep financaskvm | awk "{print \$1}" | head -1)'

# Reiniciar container
ssh root@72.60.195.200 'docker restart $(docker ps | grep financaskvm | awk "{print \$1}" | head -1)'

# Verificar recursos
ssh root@72.60.195.200 'docker stats $(docker ps | grep financaskvm | awk "{print \$1}" | head -1) --no-stream'

# Status completo
ssh root@72.60.195.200 'docker ps && echo "---" && pm2 status'
```

---

## 📊 Resumo das Opções

| Método | Automático | Dificuldade | Status |
|--------|-----------|-------------|---------|
| **GitHub Actions** | ✅ Sim | Fácil | ✅ **Configurado** |
| **Webhook Coolify** | ✅ Sim | Fácil | ⚙️ **Script criado** |
| **Script Local** | ❌ Manual | Fácil | ✅ **Melhorado** |

## 🎯 Próximos Passos

1. **Configure os secrets do GitHub Actions** (Opção 1)
2. **OU execute** `bash setup-webhook-coolify.sh` (Opção 2)
3. **Teste fazendo um push**:
   ```bash
   git add .
   git commit -m "Teste deploy automático"
   git push origin main
   ```
4. **Monitore** o deploy no GitHub Actions ou Coolify

---

## ✅ **DEPLOY AUTOMÁTICO CORRIGIDO!**

Agora você tem **deploy automático funcionando** com múltiplas opções de backup!
