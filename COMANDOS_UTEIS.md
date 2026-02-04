# Comandos Úteis - Servidor Finanças Zen

## Scripts Principais

```bash
# Configuração inicial do servidor
bash scripts/setup-server.sh

# Deploy da aplicação
bash scripts/deploy-app.sh

# Migração de dados
bash scripts/migrate-data.sh

# Manutenção do sistema
bash scripts/maintenance.sh
```

## Gerenciamento da Aplicação

```bash
# Ver status da aplicação
pm2 status

# Reiniciar aplicação
pm2 restart financas-zen

# Ver logs em tempo real
pm2 logs financas-zen

# Parar aplicação
pm2 stop financas-zen

# Iniciar aplicação
pm2 start financas-zen
```

## Banco de Dados

```bash
# Conectar ao banco
psql -U financas_user -h localhost -d financas_zen

# Backup manual
pg_dump -U financas_user -h localhost financas_zen > backup.sql

# Restaurar backup
psql -U financas_user -h localhost -d financas_zen < backup.sql

# Ver tamanho do banco
psql -U financas_user -h localhost -d financas_zen -c "SELECT pg_size_pretty(pg_database_size('financas_zen'));"
```

## Nginx

```bash
# Testar configuração
nginx -t

# Recarregar configuração
systemctl reload nginx

# Ver logs de acesso
tail -f /var/log/nginx/access.log

# Ver logs de erro
tail -f /var/log/nginx/error.log
```

## SSL/Certificados

```bash
# Renovar certificados
certbot renew

# Ver status dos certificados
certbot certificates

# Configurar SSL para domínio
certbot --nginx -d seudominio.com
```