# 🔧 Guia de Recuperação do Servidor Integrator

## 📊 Status Atual
- **Servidor**: 209.50.241.25
- **Status**: Responde a PING mas SSH inacessível
- **Causa**: Servidor travou durante build do Next.js (consumo excessivo de RAM)
- **Porta aplicação**: 3005

## 🚨 AÇÃO IMEDIATA NECESSÁRIA

### 1. Reiniciar o Servidor
Acesse o painel do provedor de hospedagem e reinicie o servidor.

### 2. Após Reiniciar - Verificar Acesso
```bash
ssh root@209.50.241.25
# Senha: tq6vJPwtZbOCW3kj
```

## 🎯 Opções de Deploy (Escolha UMA)

### OPÇÃO A: Deploy Leve (RECOMENDADO)
**Build local + Upload de arquivos compilados**
- ✅ Não consome RAM do servidor
- ✅ Mais rápido
- ✅ Mais seguro

```bash
# No seu computador local:
cd /Users/carloshorst/Documents/DESENVOLVIMENTO/BACKUP/FINANCAS\ ZEN/Financaskvm_vercel
chmod +x SCRIPTS/deploy-servidor-light.sh
bash SCRIPTS/deploy-servidor-light.sh
```

### OPÇÃO B: Deploy com Docker
**Build local da imagem + Deploy no servidor**
- ✅ Isolamento completo
- ✅ Fácil rollback
- ⚠️ Requer Docker instalado no servidor

```bash
# No seu computador local:
chmod +x SCRIPTS/deploy-servidor-docker.sh
bash SCRIPTS/deploy-servidor-docker.sh
```

### OPÇÃO C: Deploy Tradicional (NÃO RECOMENDADO)
**Build direto no servidor**
- ⚠️ Pode travar o servidor novamente
- ⚠️ Consome muita RAM

```bash
# Apenas se o servidor tiver RAM suficiente (4GB+)
ssh root@209.50.241.25
cd /var/www/financaszen
bash SCRIPTS/deploy-servidor.sh
```

## 📋 Checklist Pós-Deploy

### 1. Verificar Banco de Dados
```bash
ssh root@209.50.241.25
sudo -u postgres psql
\l  # Listar bancos
\c financaszen  # Conectar
\dt  # Listar tabelas
\q  # Sair
```

### 2. Verificar Aplicação
```bash
# Status do PM2
ssh root@209.50.241.25 'pm2 status'

# Logs da aplicação
ssh root@209.50.241.25 'pm2 logs financaszen --lines 50'

# Testar endpoint
curl http://209.50.241.25:3005/api/health
```

### 3. Configurar Nginx
```bash
ssh root@209.50.241.25
cd /var/www/financaszen
bash SCRIPTS/setup-nginx.sh
```

### 4. Configurar SSL
```bash
ssh root@209.50.241.25
certbot --nginx -d financas.chorstconsult.com.br
```

### 5. Testar Acesso
- HTTP: http://209.50.241.25:3005
- HTTPS: https://financas.chorstconsult.com.br

## 🔐 Credenciais

### Servidor SSH
- **IP**: 209.50.241.25
- **Usuário**: root
- **Porta**: 22
- **Senha**: tq6vJPwtZbOCW3kj

### PostgreSQL
- **Host**: localhost
- **Porta**: 5432
- **Usuário**: Chorst
- **Senha**: Double@@2026
- **Banco**: financaszen

### Aplicação
- **Porta**: 3005
- **Domínio**: financas.chorstconsult.com.br
- **Admin**: admin@financaszen.com / Admin@123456

## 🛠️ Comandos Úteis

### Gerenciar PM2
```bash
pm2 status                    # Ver status
pm2 logs financaszen          # Ver logs
pm2 restart financaszen       # Reiniciar
pm2 stop financaszen          # Parar
pm2 delete financaszen        # Remover
```

### Verificar Recursos
```bash
free -h                       # Memória
df -h                         # Disco
top                           # Processos
htop                          # Processos (visual)
```

### Nginx
```bash
nginx -t                      # Testar configuração
systemctl status nginx        # Status
systemctl restart nginx       # Reiniciar
tail -f /var/log/nginx/error.log  # Logs de erro
```

## 🐛 Troubleshooting

### Problema: Porta 3005 já em uso
```bash
lsof -i :3005
kill -9 <PID>
pm2 restart financaszen
```

### Problema: Erro de conexão com banco
```bash
# Verificar se PostgreSQL está rodando
systemctl status postgresql

# Reiniciar PostgreSQL
systemctl restart postgresql

# Testar conexão
psql -U Chorst -d financaszen -h localhost
```

### Problema: Erro de permissão
```bash
chown -R root:root /var/www/financaszen
chmod -R 755 /var/www/financaszen
```

### Problema: Build falha por falta de memória
```bash
# Criar swap temporário
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile

# Após o build, remover swap
swapoff /swapfile
rm /swapfile
```

## 📞 Próximos Passos

1. ✅ Reiniciar servidor via painel do provedor
2. ⏳ Aguardar servidor voltar (2-5 minutos)
3. ✅ Testar SSH: `ssh root@209.50.241.25`
4. ✅ Executar deploy leve (Opção A)
5. ✅ Configurar Nginx
6. ✅ Configurar SSL
7. ✅ Testar aplicação

## 📝 Notas Importantes

- **Sempre use a Opção A (Deploy Leve)** para evitar travar o servidor
- **Monitore o uso de RAM** durante o deploy: `watch -n 1 free -h`
- **Faça backup do banco** antes de rodar migrations: `pg_dump financaszen > backup.sql`
- **Teste localmente** antes de fazer deploy em produção

## 🔗 Links Úteis

- Vercel (produção): https://financaskvm-vercel.vercel.app
- Servidor (após deploy): https://financas.chorstconsult.com.br
- Repositório: https://github.com/Chorst09/financaskvm_vercel
