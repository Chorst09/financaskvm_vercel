# 📋 Instruções de Deploy Manual

## Problema
A Coolify não consegue fazer deploy automático porque a chave SSH do GitHub não está configurada no container.

## Solução: Deploy Manual via SSH

### Opção 1: Via Painel Hostinger (Recomendado)

1. Acesse: https://www.hostinger.com.br
2. Vá para: **Servidores > srv1332404.hstgr.cloud**
3. Clique em: **Gerenciar > Terminal**
4. Execute o script de deploy:

```bash
bash /root/deploy-script-kvm.sh
```

### Opção 2: Via SSH Local

```bash
bash deploy-manual-ssh.sh
```

## O que o Deploy Faz

1. ✅ Puxa código do GitHub (`git pull origin main`)
2. ✅ Instala dependências (`npm install --production`)
3. ✅ Gera Prisma (`npx prisma generate`)
4. ✅ Constrói aplicação (`npm run build`)
5. ✅ Reinicia PM2 (`pm2 restart financaskvm`)
6. ✅ Verifica status

## Tempo Estimado

⏱️ **5-10 minutos** (dependendo da conexão)

## Após o Deploy

- Acesse: **http://72.60.195.200/**
- Ou: **http://72.60.195.200:8000/**
- Ou: **http://financazen72.60.195.200/**

## Credenciais de Teste

**Admin:**
- Email: `chorstconsult@gmail.com`
- Senha: `Chorst@2025`

## Solução Permanente: Configurar SSH no GitHub

Para evitar esse problema no futuro, configure a chave SSH no GitHub:

1. Gere chave SSH no servidor:
```bash
ssh-keygen -t ed25519 -C "root@72.60.195.200"
```

2. Copie a chave pública:
```bash
cat ~/.ssh/id_ed25519.pub
```

3. Adicione em: https://github.com/settings/keys

4. Configure no Git:
```bash
git config --global user.email "seu-email@github.com"
git config --global user.name "Seu Nome"
```

## Troubleshooting

### Erro: "npm: command not found"
- Node.js não está instalado
- Solução: `curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt-get install -y nodejs`

### Erro: "pm2: command not found"
- PM2 não está instalado globalmente
- Solução: `npm install -g pm2`

### Erro: "git: command not found"
- Git não está instalado
- Solução: `apt-get install -y git`

## Logs

Ver logs da aplicação:
```bash
pm2 logs financaskvm
```

Ver logs do Nginx:
```bash
tail -f /var/log/nginx/financaskvm_access.log
```
