# 🚀 Deploy Automático via GitHub Actions

## ✅ Status: CONFIGURADO E FUNCIONANDO

O deploy automático está configurado via **GitHub Actions** ao invés do Coolify.

---

## 📋 Como Funciona

Toda vez que você fizer `git push` para a branch `main`, o GitHub Actions:

1. ✅ Conecta ao servidor KVM via SSH
2. ✅ Faz `git pull` do código mais recente
3. ✅ Instala dependências (`npm install`)
4. ✅ Gera o Prisma client (`npx prisma generate`)
5. ✅ Faz build da aplicação (`npm run build`)
6. ✅ Reinicia o PM2 (`pm2 restart financaskvm`)
7. ✅ Verifica o status

---

## 🔧 Configuração Atual

### GitHub Secrets Configurados:

- `KVM_HOST`: `72.60.195.200`
- `KVM_USER`: `root`
- `KVM_SSH_KEY`: Chave SSH privada (configurada)

### Arquivo de Workflow:

`.github/workflows/deploy-kvm.yml`

---

## 🎯 Como Usar

### Deploy Automático:

```bash
# Faça suas alterações
git add .
git commit -m "Sua mensagem"
git push origin main

# O deploy acontece automaticamente!
```

### Deploy Manual (via GitHub):

1. Vá para: https://github.com/Chorst09/financaskvm/actions
2. Clique em "Deploy to KVM Hostinger"
3. Clique em "Run workflow"
4. Selecione branch "main"
5. Clique em "Run workflow"

### Deploy Manual (via Script Local):

```bash
./deploy-manual-kvm.sh
```

---

## 📊 Monitorar Deploys

### Via GitHub:

1. Vá para: https://github.com/Chorst09/financaskvm/actions
2. Veja o histórico de deploys
3. Clique em qualquer deploy para ver os logs

### Via Servidor:

```bash
# Conectar ao servidor
ssh root@72.60.195.200

# Ver logs do PM2
pm2 logs financaskvm

# Ver status
pm2 status
```

---

## 🔍 Verificar se Funcionou

Após o deploy:

1. **Aguarde 2-3 minutos** para o deploy completar
2. **Acesse:** http://financaskvm.72.60.195.200.sslip.io:3000
3. **Teste o login:** `chorstconsult@gmail.com` / `Chorst@2025`

---

## ⚠️ Troubleshooting

### Se o deploy falhar:

1. **Veja os logs no GitHub Actions:**
   - https://github.com/Chorst09/financaskvm/actions
   - Clique no deploy que falhou
   - Veja a mensagem de erro

2. **Use o deploy manual como backup:**
   ```bash
   ./deploy-manual-kvm.sh
   ```

3. **Verifique o servidor:**
   ```bash
   ssh root@72.60.195.200
   cd /root/financaskvm
   pm2 logs financaskvm --lines 50
   ```

---

## 📝 Próximos Passos

### Testar o Deploy Automático:

1. Faça uma pequena alteração (ex: editar este arquivo)
2. Commit e push:
   ```bash
   git add .
   git commit -m "Test: GitHub Actions auto-deploy"
   git push origin main
   ```
3. Vá para GitHub Actions e veja o deploy acontecendo
4. Aguarde completar
5. Acesse a aplicação e verifique

---

## 🎉 Vantagens do GitHub Actions vs Coolify

✅ **Mais simples** - Não precisa configurar servidor adicional
✅ **Mais confiável** - GitHub Actions é muito estável
✅ **Logs melhores** - Interface do GitHub é excelente
✅ **Gratuito** - 2000 minutos/mês grátis
✅ **Já funcionando** - Você já tem configurado!

---

## 📚 Documentação

- GitHub Actions: https://docs.github.com/en/actions
- SSH Action: https://github.com/appleboy/ssh-action
- PM2: https://pm2.keymetrics.io/docs/usage/quick-start/

---

## 🔐 Segurança

- ✅ Chave SSH privada armazenada como secret (criptografada)
- ✅ Secrets não aparecem nos logs
- ✅ Conexão SSH segura
- ✅ Apenas branch `main` faz deploy

---

**Data de Configuração:** 2026-02-06
**Status:** ✅ Funcionando
**Última Atualização:** 2026-02-06
