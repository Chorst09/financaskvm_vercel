# 🏦 Finanças Zen - Servidor KVM

Sistema completo de gestão financeira pessoal otimizado para servidor KVM da Hostinger.

## 🚀 Deploy Rápido

### 1. Configurar Servidor
```bash
# No servidor KVM (via SSH)
git clone https://github.com/Chorst09/financaskvm.git
cd financaskvm
bash scripts/setup-server.sh
```

### 2. Deploy da Aplicação
```bash
bash scripts/deploy-app.sh
```

### 3. Migrar Dados
```bash
bash scripts/migrate-data.sh
```

## 📋 Stack Tecnológica

- **Frontend**: Next.js 16 + React 18 + TypeScript
- **Backend**: Next.js API Routes + Prisma ORM
- **Banco**: PostgreSQL 17
- **Autenticação**: NextAuth.js
- **Servidor**: Nginx + PM2
- **SSL**: Let's Encrypt (automático)
- **Monitoramento**: Scripts personalizados

## 🔧 Funcionalidades

- ✅ Gestão de transações financeiras
- ✅ Controle de cartões de crédito
- ✅ Previsões e orçamentos
- ✅ Gestão de veículos e despesas
- ✅ Metas financeiras
- ✅ Analytics e relatórios
- ✅ Sistema de backup automático
- ✅ Integração Google Drive (opcional)
- ✅ Sistema de licenças
- ✅ Multi-usuário com famílias

## 📁 Estrutura dos Scripts

```
scripts/
├── setup-server.sh     # Configuração inicial do servidor
├── deploy-app.sh       # Deploy da aplicação
├── migrate-data.sh     # Migração de dados
└── maintenance.sh      # Manutenção e monitoramento
```

## 🌐 Configuração de Domínio

1. Aponte seu domínio para o IP do servidor
2. O SSL será configurado automaticamente
3. Acesse: `https://seudominio.com`

## 📊 Monitoramento

```bash
# Status geral
bash scripts/maintenance.sh

# Logs da aplicação
pm2 logs financas-zen

# Status dos serviços
systemctl status nginx postgresql
```

## 🔒 Segurança

- Firewall UFW configurado
- Fail2ban para proteção contra ataques
- SSL/TLS automático
- Backup automático diário
- Senhas criptografadas

## 📖 Documentação Completa

- [Guia de Migração](MIGRAÇÃO_HOSTINGER.md)
- [Comandos Úteis](COMANDOS_UTEIS.md)
- [Documentação Técnica](docs/)

## 🆘 Suporte

Para problemas ou dúvidas:
1. Verifique os logs: `pm2 logs financas-zen`
2. Execute manutenção: `bash scripts/maintenance.sh`
3. Consulte a documentação completa

---

**Desenvolvido para máxima performance e confiabilidade em servidores KVM** 🚀