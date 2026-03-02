# Checklist de Migração para Novo Servidor KVM

## 📋 Preparação (Antes da Migração)

### GitHub
- [ ] Repositório está público/privado conforme necessário
- [ ] Todos os arquivos sensíveis estão em `.gitignore`
- [ ] `.env.production` NÃO está no repositório
- [ ] Backup de dados foi realizado
- [ ] Última versão foi feito push para `main`

### Credenciais
- [ ] Todas as credenciais foram anotadas em local seguro
- [ ] SSH key para novo servidor foi gerada
- [ ] GitHub secrets foram preparados:
  - [ ] `KVM_HOST` - IP do novo servidor
  - [ ] `KVM_USER` - Usuário SSH (ex: root)
  - [ ] `KVM_SSH_KEY` - Chave privada SSH

### Novo Servidor
- [ ] Node.js 20+ instalado
- [ ] npm instalado
- [ ] PostgreSQL 14+ instalado ou acesso a banco PostgreSQL
- [ ] PM2 instalado globalmente: `npm install -g pm2`
- [ ] Git instalado e configurado
- [ ] Nginx instalado (opcional, para reverse proxy)
- [ ] Firewall configurado (portas 22, 80, 443 abertas)

## 🚀 Execução da Migração

### 1. Clonar Repositório
- [ ] SSH key adicionada ao servidor
- [ ] Repositório clonado em `/root/financaskvm`
- [ ] Permissões de arquivo estão corretas

### 2. Configurar Ambiente
- [ ] `.env.production` criado baseado em `.env.production.example`
- [ ] `DATABASE_URL` configurado corretamente
- [ ] `NEXTAUTH_URL` aponta para novo servidor
- [ ] `NEXTAUTH_SECRET` foi gerado com: `openssl rand -base64 32`
- [ ] Todas as chaves de API foram adicionadas
- [ ] Arquivo `.env.production` tem permissões 600: `chmod 600 .env.production`

### 3. Instalar Dependências
- [ ] `npm ci --legacy-peer-deps` executado com sucesso
- [ ] Sem erros de dependência
- [ ] `node_modules` foi criado

### 4. Banco de Dados
- [ ] PostgreSQL está rodando
- [ ] Conexão com banco foi testada: `psql $DATABASE_URL -c "SELECT 1"`
- [ ] `npx prisma generate` executado
- [ ] `npx prisma migrate deploy` executado com sucesso
- [ ] Se falhar, `npx prisma db push` foi executado
- [ ] Schema do banco está atualizado

### 5. Build
- [ ] `npm run build` executado com sucesso
- [ ] Sem erros de compilação
- [ ] Diretório `.next` foi criado
- [ ] Tamanho do build é razoável (< 500MB)

### 6. PM2 Setup
- [ ] `ecosystem.config.js` foi criado/atualizado
- [ ] Diretório `logs/` foi criado
- [ ] `pm2 start ecosystem.config.js` executado
- [ ] `pm2 save` executado
- [ ] `pm2 startup` executado
- [ ] `pm2 status` mostra aplicação como "online"

### 7. Verificação Inicial
- [ ] Aplicação responde em `http://localhost:3000`
- [ ] Logs não mostram erros: `pm2 logs financaskvm`
- [ ] Banco de dados está acessível
- [ ] Autenticação funciona

### 8. Nginx (Reverse Proxy)
- [ ] Nginx configurado para proxy para localhost:3000
- [ ] SSL/TLS configurado (Certbot)
- [ ] Redirecionamento HTTP → HTTPS funciona
- [ ] Headers de segurança estão configurados
- [ ] `sudo nginx -t` passa sem erros
- [ ] `sudo systemctl restart nginx` executado

### 9. GitHub Actions
- [ ] Secrets adicionados no repositório:
  - [ ] `KVM_HOST`
  - [ ] `KVM_USER`
  - [ ] `KVM_SSH_KEY`
- [ ] Workflow `.github/workflows/deploy-kvm.yml` está ativo
- [ ] Teste de deploy automático realizado (push para main)
- [ ] Deploy automático funcionou corretamente

### 10. Testes Funcionais
- [ ] Login funciona
- [ ] Dashboard carrega
- [ ] Cartões de crédito carregam (sem ChunkLoadError)
- [ ] Gráficos renderizam
- [ ] Formulários funcionam
- [ ] Logout funciona
- [ ] Sessão persiste após refresh

### 11. Monitoramento
- [ ] PM2 monit configurado
- [ ] Logs estão sendo salvos em `logs/`
- [ ] Rotação de logs configurada
- [ ] Alertas de erro configurados (opcional)

### 12. Backup
- [ ] Backup do banco foi realizado
- [ ] Backup foi testado (restauração bem-sucedida)
- [ ] Backup está armazenado em local seguro
- [ ] Estratégia de backup automático foi configurada

## ✅ Pós-Migração

### Validação
- [ ] Aplicação está estável por 24 horas
- [ ] Sem erros nos logs
- [ ] Performance é aceitável
- [ ] Usuários conseguem acessar

### Documentação
- [ ] Credenciais foram anotadas em local seguro
- [ ] Procedimentos de backup foram documentados
- [ ] Contatos de suporte foram atualizados
- [ ] Runbook de troubleshooting foi criado

### Limpeza
- [ ] Servidor antigo foi desligado/removido
- [ ] Dados antigos foram deletados com segurança
- [ ] Certificados SSL antigos foram revogados
- [ ] DNS foi atualizado (se necessário)

### Comunicação
- [ ] Usuários foram notificados da migração
- [ ] Equipe foi informada dos novos detalhes de acesso
- [ ] Documentação foi atualizada

## 🆘 Troubleshooting Rápido

### Aplicação não inicia
```bash
# Verificar logs
pm2 logs financaskvm

# Verificar variáveis de ambiente
env | grep -E "DATABASE|NEXTAUTH|NODE"

# Tentar iniciar manualmente
npm start
```

### Erro de conexão com banco
```bash
# Testar conexão
psql $DATABASE_URL -c "SELECT 1"

# Verificar string de conexão
echo $DATABASE_URL

# Verificar se PostgreSQL está rodando
sudo systemctl status postgresql
```

### ChunkLoadError
```bash
# Limpar cache e rebuildar
rm -rf .next
npm run build
pm2 restart financaskvm
```

### Porta 3000 em uso
```bash
# Encontrar processo
lsof -i :3000

# Matar processo
kill -9 [PID]

# Reiniciar PM2
pm2 restart financaskvm
```

### Nginx não funciona
```bash
# Testar configuração
sudo nginx -t

# Ver logs
sudo tail -f /var/log/nginx/error.log

# Reiniciar
sudo systemctl restart nginx
```

## 📞 Contatos de Suporte

- **Hostinger Support:** [support.hostinger.com](https://support.hostinger.com)
- **PostgreSQL Docs:** [postgresql.org/docs](https://www.postgresql.org/docs/)
- **Next.js Docs:** [nextjs.org/docs](https://nextjs.org/docs)
- **PM2 Docs:** [pm2.keymetrics.io](https://pm2.keymetrics.io)

## 📝 Notas Adicionais

```
[Espaço para anotações específicas da sua migração]
```

---

**Data de Migração:** _______________
**Servidor Antigo:** _______________
**Servidor Novo:** _______________
**Responsável:** _______________
