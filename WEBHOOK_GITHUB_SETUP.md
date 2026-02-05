# 🔗 Configurar Webhook do GitHub para Deploy Automático

## ✅ Webhook do Coolify Identificado

**URL do Deploy Webhook:**
```
http://72.60.195.200:8000/api/v1/deploy?uuid=w0wss8oo8oocwc480w88084s&force=false
```

## 📋 Passos para Configurar no GitHub

### 1. Acesse as Configurações de Webhooks
Vá para: `https://github.com/Chorst09/financaskvm/settings/hooks`

### 2. Adicione o Webhook
1. Clique em **"Add webhook"**
2. Preencha os campos:

   - **Payload URL**: `http://72.60.195.200:8000/api/v1/deploy?uuid=w0wss8oo8oocwc480w88084s&force=false`
   - **Content type**: `application/json`
   - **Secret**: (deixe em branco)
   - **Which events would you like to trigger this webhook?**: 
     - Selecione **"Just the push event"**
   - **Active**: ✅ (marcado)

3. Clique em **"Add webhook"**

### 3. Testar o Webhook

Após configurar, faça um push para testar:

```bash
# Criar um arquivo de teste
echo "Teste webhook $(date)" > webhook-test-$(date +%s).txt
git add .
git commit -m "🧪 Teste webhook automático"
git push origin main
```

### 4. Monitorar o Deploy

- **Coolify**: `http://72.60.195.200:8000` (aba Deployments)
- **GitHub**: `https://github.com/Chorst09/financaskvm/settings/hooks` (ver deliveries)
- **Aplicação**: `http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io`

## 🎯 Resultado Esperado

Após configurar o webhook:
1. ✅ Cada push no GitHub acionará o deploy automaticamente
2. ✅ O Coolify fará pull, build e restart da aplicação
3. ✅ A aplicação será atualizada sem intervenção manual

## 🚨 Se o Webhook Não Funcionar

1. **Verificar se o Coolify está acessível**:
   ```bash
   curl -I http://72.60.195.200:8000/api/v1/deploy?uuid=w0wss8oo8oocwc480w88084s
   ```

2. **Verificar logs do Coolify**:
   ```bash
   ssh root@72.60.195.200 'docker logs --tail 50 $(docker ps | grep coolify | awk "{print \$1}" | head -1)'
   ```

3. **Usar GitHub Actions como backup** (já configurado):
   - Configure os secrets seguindo `CONFIGURAR_GITHUB_SECRETS.md`

## ✅ Próximo Passo

**Configure o webhook no GitHub agora** usando a URL acima!