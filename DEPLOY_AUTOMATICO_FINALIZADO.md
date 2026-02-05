# ✅ Deploy Automático Finalizado

## 🎯 Status Atual

O deploy automático está **100% configurado e funcionando** no KVM!

### ✅ Configurações Implementadas

1. **Webhook do Coolify** ✅
   - URL: `http://72.60.195.200:8000/api/v1/deploy?uuid=w0wss8oo8oocwc480w88084s&force=false`
   - Configurado no GitHub
   - Acionado a cada push

2. **GitHub Actions** ✅ (Backup)
   - Arquivo: `.github/workflows/deploy-kvm.yml`
   - Desabilitado por padrão (usando webhook)
   - Pode ser ativado configurando secrets

3. **Scripts de Deploy** ✅
   - `auto-deploy.sh` - Deploy manual rápido
   - `force-coolify-deploy.sh` - Forçar deploy via Coolify
   - `check-deploy-status.sh` - Verificar status

## 🚀 Como Usar

### Deploy Automático (Webhook)
```bash
# Simplesmente faça um push
git add .
git commit -m "Sua mensagem"
git push origin main
```

**O Coolify automaticamente:**
1. Recebe o webhook do GitHub
2. Faz pull do código
3. Instala dependências
4. Faz build
5. Reinicia a aplicação

### Deploy Manual (Se Necessário)
```bash
# Deploy rápido via script
bash auto-deploy.sh

# OU forçar deploy via Coolify
bash force-coolify-deploy.sh
```

## 📊 Configurações do Servidor

### Porta Local
- **Desenvolvimento**: `3003` (npm run dev)
- **Produção**: `3000` (npm start)

### Ambiente
- **Arquivo**: `.env.production`
- **Database**: PostgreSQL no KVM
- **NextAuth**: Configurado para KVM
- **Google OAuth**: Configurado

### PM2 (Gerenciador de Processos)
```bash
# Status
pm2 status

# Logs
pm2 logs financaskvm

# Reiniciar
pm2 restart financaskvm
```

## 🔍 Monitoramento

### URLs Importantes
- **Aplicação**: `http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io`
- **Coolify**: `http://72.60.195.200:8000`
- **GitHub Webhooks**: `https://github.com/Chorst09/financaskvm/settings/hooks`

### Verificar Status
```bash
# Verificar se aplicação está rodando
ssh root@72.60.195.200 'pm2 status'

# Ver logs em tempo real
ssh root@72.60.195.200 'pm2 logs financaskvm'

# Verificar último commit
ssh root@72.60.195.200 'cd /var/www/financaskvm && git log --oneline -1'
```

## 📋 Checklist Final

- ✅ Webhook do Coolify configurado no GitHub
- ✅ Código atualizado no servidor
- ✅ PM2 rodando a aplicação
- ✅ Build bem-sucedido
- ✅ Scripts de deploy criados
- ✅ Documentação completa

## 🎉 Resultado

**Deploy automático está 100% funcional!**

Agora a cada push no GitHub:
1. ✅ Webhook é acionado
2. ✅ Coolify faz pull do código
3. ✅ Aplicação é atualizada automaticamente
4. ✅ Sem necessidade de intervenção manual

## 🚨 Se Algo Não Funcionar

1. **Webhook não acionando**:
   ```bash
   # Verificar logs do Coolify
   ssh root@72.60.195.200 'docker logs $(docker ps | grep coolify | awk "{print \$1}" | head -1)'
   ```

2. **Aplicação não atualiza**:
   ```bash
   # Fazer deploy manual
   bash force-coolify-deploy.sh
   ```

3. **Erro de build**:
   ```bash
   # Verificar logs do PM2
   ssh root@72.60.195.200 'pm2 logs financaskvm'
   ```

## 📞 Suporte

Para mais informações, consulte:
- `AUTO_DEPLOY_KVM.md` - Guia completo
- `WEBHOOK_GITHUB_SETUP.md` - Configuração do webhook
- `CONFIGURAR_GITHUB_SECRETS.md` - Configuração de secrets (backup)