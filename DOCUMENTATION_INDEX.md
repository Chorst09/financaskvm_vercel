# 📚 Índice de Documentação - FinançasKVM

Guia completo de documentação para migração e operação do servidor.

---

## 🚀 Começar Aqui

### Para Migração Rápida
👉 **[QUICK_START.md](./QUICK_START.md)** - 5 passos em 15-20 minutos

### Para Migração Detalhada
👉 **[MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md)** - Instruções passo a passo completas

### Para Validação
👉 **[MIGRATION_CHECKLIST.md](./MIGRATION_CHECKLIST.md)** - Checklist de validação completa

---

## 📖 Documentação do Projeto

### Visão Geral
- **[README.md](./README.md)** - Documentação principal do projeto
  - Características
  - Stack tecnológico
  - Instalação
  - Scripts disponíveis
  - Estrutura do projeto

### Resumo da Preparação
- **[MIGRATION_SUMMARY.md](./MIGRATION_SUMMARY.md)** - O que foi feito para preparar a migração
  - Limpeza e segurança
  - Documentação criada
  - Scripts de automação
  - Arquivos adicionados
  - Próximos passos

---

## 🛠️ Guias de Configuração

### Banco de Dados
- Migrações: `npx prisma migrate dev`
- Sincronizar schema: `npx prisma db push`
- Abrir Prisma Studio: `npx prisma studio`

### Autenticação
- NextAuth.js configurado em `src/app/api/auth/[...nextauth]/route.ts`
- Google OAuth requer credenciais em `.env.production`
- Secret gerado com: `openssl rand -base64 32`

### Nginx (Reverse Proxy)
- Template: **[nginx.conf.example](./nginx.conf.example)**
- Configuração completa com SSL/TLS
- Headers de segurança
- Cache de arquivos estáticos

---

## 🔐 Scripts de Automação

### Deploy
- **[deploy-new-server.sh](./deploy-new-server.sh)** - Automação completa de deploy
  - Verifica pré-requisitos
  - Instala dependências
  - Configura banco de dados
  - Build da aplicação
  - Inicia com PM2

### SSL/TLS
- **[setup-ssl.sh](./setup-ssl.sh)** - Configuração automática de SSL
  - Obtém certificado Let's Encrypt
  - Configura renovação automática
  - Atualiza Nginx

### Backup
- **[backup-database.sh](./backup-database.sh)** - Backup automático do banco
  - Compressão com gzip
  - Verificação de integridade
  - Limpeza de backups antigos
  - Logging

---

## 📋 Arquivos de Configuração

### Variáveis de Ambiente
- **[.env.production.example](./.env.production.example)** - Template seguro
  - Documentação de cada variável
  - Instruções de geração de secrets

### Nginx
- **[nginx.conf.example](./nginx.conf.example)** - Configuração completa
  - Redirecionamento HTTP → HTTPS
  - Headers de segurança
  - Compressão Gzip
  - Cache de arquivos

---

## 🆘 Troubleshooting

### Guia Completo
👉 **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - 12 problemas comuns com soluções

### Problemas Cobertos
1. ChunkLoadError
2. Erro de conexão com banco
3. Porta 3000 em uso
4. Aplicação não inicia com PM2
5. Erro de migração do banco
6. Nginx não funciona / 502 Bad Gateway
7. SSL/TLS Certificate Error
8. Autenticação NextAuth não funciona
9. Google OAuth não funciona
10. Memória insuficiente
11. Aplicação lenta
12. Erro ao fazer deploy via GitHub Actions

---

## 🔄 CI/CD

### GitHub Actions
- Arquivo: `.github/workflows/deploy-kvm.yml`
- Trigger: Push para `main` ou manual
- Secrets necessários:
  - `KVM_HOST`
  - `KVM_USER`
  - `KVM_SSH_KEY`

### Processo de Deploy
1. Checkout do código
2. Setup Node.js
3. Cache de dependências
4. Deploy via SSH
5. Migrações do banco
6. Build da aplicação
7. Restart com PM2
8. Health check

---

## 📊 Estrutura do Projeto

```
financaskvm/
├── src/
│   ├── app/              # Next.js app directory
│   ├── components/       # Componentes React
│   ├── hooks/           # Custom hooks
│   ├── lib/             # Utilitários
│   ├── server/          # Lógica backend
│   └── shared/          # Tipos compartilhados
├── prisma/
│   ├── schema.prisma    # Schema do banco
│   └── migrations/      # Histórico de migrações
├── public/              # Arquivos estáticos
├── .github/workflows/   # CI/CD
├── Dockerfile           # Containerização
├── next.config.js       # Configuração Next.js
├── tsconfig.json        # Configuração TypeScript
└── package.json         # Dependências
```

---

## 🎯 Fluxo de Migração

```
1. PREPARAÇÃO
   ├── Revisar QUICK_START.md
   ├── Preparar credenciais
   └── Configurar GitHub Secrets

2. EXECUÇÃO
   ├── Clonar repositório
   ├── Executar deploy-new-server.sh
   ├── Validar com MIGRATION_CHECKLIST.md
   └── Configurar SSL com setup-ssl.sh

3. PÓS-MIGRAÇÃO
   ├── Configurar backup automático
   ├── Testar funcionalidades
   ├── Documentar detalhes
   └── Comunicar com usuários
```

---

## 📞 Recursos Externos

### Documentação Oficial
- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs)
- [PM2 Docs](https://pm2.keymetrics.io)
- [Nginx Docs](https://nginx.org/en/docs)
- [Certbot Docs](https://certbot.eff.org/docs)

### Ferramentas Úteis
- [OpenSSL](https://www.openssl.org/) - Geração de secrets
- [Let's Encrypt](https://letsencrypt.org/) - Certificados SSL gratuitos
- [GitHub Actions](https://github.com/features/actions) - CI/CD

---

## 🔐 Segurança

### Checklist de Segurança
- [ ] Nenhuma credencial no repositório
- [ ] `.env.production` não é versionado
- [ ] GitHub Secrets configurados
- [ ] SSH key protegida
- [ ] Certificado SSL ativo
- [ ] Firewall configurado
- [ ] Backup automático ativo
- [ ] Logs sendo monitorados

### Boas Práticas
1. Nunca fazer commit de `.env.production`
2. Rotacionar secrets regularmente
3. Manter backups em local seguro
4. Monitorar logs regularmente
5. Atualizar dependências
6. Usar HTTPS em produção
7. Configurar firewall
8. Limitar acesso SSH

---

## 📝 Notas Importantes

### Antes de Migrar
- [ ] Fazer backup do servidor antigo
- [ ] Testar SSH key para novo servidor
- [ ] Preparar todas as credenciais
- [ ] Revisar documentação

### Durante a Migração
- [ ] Seguir QUICK_START.md ou MIGRATION_GUIDE.md
- [ ] Usar MIGRATION_CHECKLIST.md para validação
- [ ] Testar funcionalidades principais
- [ ] Verificar logs

### Após a Migração
- [ ] Validar por 24 horas
- [ ] Configurar backup automático
- [ ] Documentar novos detalhes
- [ ] Comunicar com usuários

---

## 🎓 Aprendizado

### Para Iniciantes
1. Ler [README.md](./README.md)
2. Seguir [QUICK_START.md](./QUICK_START.md)
3. Consultar [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) se necessário

### Para Avançados
1. Revisar [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md)
2. Customizar scripts conforme necessário
3. Implementar monitoramento adicional
4. Otimizar performance

---

## 📞 Suporte

### Documentação Disponível
- Todos os arquivos `.md` neste repositório
- Comentários nos scripts `.sh`
- Exemplos de configuração (`.example`)

### Quando Pedir Ajuda
1. Consultar [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
2. Verificar logs: `pm2 logs financaskvm`
3. Testar conectividade: `psql $DATABASE_URL -c "SELECT 1"`
4. Revisar variáveis de ambiente

---

## 📅 Histórico de Atualizações

- **Março 2026** - Preparação completa para migração
  - Documentação criada
  - Scripts de automação
  - Configuração de segurança
  - CI/CD melhorado

---

## ✨ Próximas Melhorias

- [ ] Adicionar monitoramento com Prometheus
- [ ] Implementar alertas automáticos
- [ ] Criar dashboard de status
- [ ] Adicionar testes automatizados
- [ ] Documentar API endpoints
- [ ] Criar guia de contribuição

---

**Última atualização:** Março 2026

**Versão:** 1.0.0

**Status:** ✅ Pronto para Produção
