# ✅ Checklist de Implementação - Refatoração PostgreSQL + Prisma

## 📋 Fase 1: Preparação

- [ ] Revisar documentação em `docs/DATABASE_MIGRATION_GUIDE.md`
- [ ] Revisar documentação em `docs/SETUP_INSTRUCTIONS.md`
- [ ] Fazer backup de dados existentes do Google Drive
- [ ] Criar conta no Neon (https://neon.tech)
- [ ] Criar novo projeto no Neon
- [ ] Copiar connection string do Neon

## 🔧 Fase 2: Configuração Inicial

- [ ] Instalar dependências: `npm install`
- [ ] Configurar `.env.local`:
  ```
  DATABASE_URL=postgresql://...
  NEXTAUTH_SECRET=openssl rand -base64 32
  NEXTAUTH_URL=http://localhost:3000
  GOOGLE_CLIENT_ID=...
  GOOGLE_CLIENT_SECRET=...
  ```
- [ ] Gerar NEXTAUTH_SECRET: `openssl rand -base64 32`
- [ ] Verificar que `.env.local` não está no git

## 🗄️ Fase 3: Banco de Dados

- [ ] Executar: `npm run db:push`
- [ ] Verificar que todas as tabelas foram criadas
- [ ] Executar: `npm run db:seed`
- [ ] Verificar dados de teste: `npm run db:studio`
- [ ] Testar login com usuario1@example.com / senha123

## 🔐 Fase 4: Autenticação

- [ ] Testar registro de novo usuário:
  ```bash
  curl -X POST http://localhost:3000/api/auth/register \
    -H "Content-Type: application/json" \
    -d '{"email":"teste@example.com","name":"Teste","password":"senha123"}'
  ```
- [ ] Testar login com email/senha
- [ ] Testar login com Google OAuth
- [ ] Verificar que sessão é criada corretamente
- [ ] Verificar que JWT token é gerado

## 📡 Fase 5: API Routes

### Transações
- [ ] Testar GET `/api/transactions`
- [ ] Testar POST `/api/transactions`
- [ ] Testar filtros (startDate, endDate, categoryId)
- [ ] Testar que usuário só vê suas transações

### Contas Bancárias
- [ ] Testar GET `/api/bank-accounts`
- [ ] Testar POST `/api/bank-accounts`
- [ ] Testar validação de duplicatas

### Cartões de Crédito
- [ ] Testar GET `/api/credit-cards`
- [ ] Testar POST `/api/credit-cards`
- [ ] Testar validação de dias (1-31)

### Categorias
- [ ] Testar GET `/api/categories`
- [ ] Testar POST `/api/categories`
- [ ] Testar filtro por tipo (income/expense)

## 🎣 Fase 6: Hooks React

- [ ] Testar `useTransactions` em componente
- [ ] Testar `useCategories` em componente
- [ ] Testar `useBankAccounts` em componente
- [ ] Testar `useCreditCards` em componente
- [ ] Verificar que dados são carregados corretamente
- [ ] Verificar que erros são tratados

## 🔄 Fase 7: Migração de Dados (Se Aplicável)

- [ ] Exportar dados do Google Drive em JSON
- [ ] Salvar em `data/export.json`
- [ ] Adaptar script `scripts/migrate-from-google-drive.example.ts`
- [ ] Executar: `npx ts-node scripts/migrate-from-google-drive.example.ts`
- [ ] Verificar dados migrados em `npm run db:studio`
- [ ] Validar integridade dos dados

## 🧹 Fase 8: Limpeza de Código Legado

- [ ] Remover dependências do Google Drive:
  ```bash
  npm uninstall googleapis gapi-script
  ```
- [ ] Remover arquivos legados:
  - [ ] `src/lib/google-drive.ts`
  - [ ] `src/hooks/useGoogleDrive.ts`
  - [ ] `src/app/api/google-drive/*`
- [ ] Remover imports do Google Drive em componentes
- [ ] Remover variáveis de ambiente do Google Drive (opcional)
- [ ] Procurar por referências ao Google Drive:
  ```bash
  grep -r "google-drive" src/
  grep -r "googleapis" src/
  grep -r "useGoogleDrive" src/
  ```

## 🧪 Fase 9: Testes

### Testes Manuais
- [ ] Testar fluxo completo de registro
- [ ] Testar fluxo completo de login
- [ ] Testar criar transação
- [ ] Testar listar transações
- [ ] Testar criar conta bancária
- [ ] Testar criar cartão de crédito
- [ ] Testar criar categoria
- [ ] Testar logout
- [ ] Testar que dados de outro usuário não são acessíveis

### Testes de Segurança
- [ ] Testar que senha é hasheada (não em texto plano)
- [ ] Testar que JWT token expira
- [ ] Testar que usuário não autenticado não acessa APIs
- [ ] Testar que usuário não pode acessar dados de outro usuário
- [ ] Testar validação de entrada (SQL injection, XSS)

### Testes de Performance
- [ ] Testar que queries são rápidas
- [ ] Testar que índices estão funcionando
- [ ] Testar com 1000+ transações
- [ ] Verificar N+1 queries com Prisma Studio

## 📱 Fase 10: Integração com Frontend

- [ ] Atualizar componentes para usar novos hooks
- [ ] Remover chamadas ao Google Drive
- [ ] Testar cada página:
  - [ ] Dashboard
  - [ ] Transações
  - [ ] Contas Bancárias
  - [ ] Cartões de Crédito
  - [ ] Categorias
  - [ ] Metas Financeiras
  - [ ] Investimentos
  - [ ] Veículos
  - [ ] Renovações
  - [ ] Viagens
- [ ] Testar que dados são persistidos
- [ ] Testar que mudanças são refletidas em tempo real

## 🚀 Fase 11: Deploy em Staging

- [ ] Criar branch `staging`
- [ ] Fazer push de todas as mudanças
- [ ] Configurar variáveis de ambiente em staging
- [ ] Deploy em staging
- [ ] Testar em staging:
  - [ ] Registro de novo usuário
  - [ ] Login
  - [ ] CRUD de transações
  - [ ] Autenticação com Google
- [ ] Verificar logs de erro
- [ ] Verificar performance

## 📊 Fase 12: Validação Final

- [ ] Revisar schema Prisma
- [ ] Revisar rotas de API
- [ ] Revisar autenticação
- [ ] Revisar validações
- [ ] Revisar tratamento de erros
- [ ] Revisar documentação
- [ ] Revisar código para best practices
- [ ] Executar linter: `npm run lint`
- [ ] Executar type check: `npm run typecheck`

## 🚀 Fase 13: Deploy em Produção

- [ ] Criar branch `main` com todas as mudanças
- [ ] Fazer code review
- [ ] Configurar variáveis de ambiente em produção
- [ ] Fazer backup do banco de dados antigo
- [ ] Deploy em produção
- [ ] Monitorar logs
- [ ] Testar em produção:
  - [ ] Registro
  - [ ] Login
  - [ ] CRUD de transações
  - [ ] Autenticação com Google
- [ ] Comunicar aos usuários sobre a mudança
- [ ] Manter suporte para dados antigos (se necessário)

## 📝 Fase 14: Pós-Deploy

- [ ] Monitorar erros em produção
- [ ] Monitorar performance
- [ ] Coletar feedback dos usuários
- [ ] Corrigir bugs encontrados
- [ ] Otimizar queries lentas
- [ ] Implementar melhorias sugeridas
- [ ] Documentar lições aprendidas

## 🔒 Fase 15: Segurança Adicional (Futuro)

- [ ] Implementar rate limiting
- [ ] Implementar 2FA
- [ ] Implementar refresh tokens
- [ ] Implementar logs de auditoria
- [ ] Implementar CSRF protection
- [ ] Implementar validação de email
- [ ] Implementar password reset
- [ ] Implementar account recovery

## 📈 Fase 16: Otimizações (Futuro)

- [ ] Implementar cache com Redis
- [ ] Implementar query caching
- [ ] Implementar batch operations
- [ ] Implementar full-text search
- [ ] Implementar soft deletes
- [ ] Implementar data archiving
- [ ] Implementar data export

---

## 📞 Contatos Úteis

- **Neon Support**: https://neon.tech/docs/
- **Prisma Support**: https://www.prisma.io/docs/
- **NextAuth Support**: https://next-auth.js.org/
- **PostgreSQL Support**: https://www.postgresql.org/docs/

---

## 📚 Documentação de Referência

- [DATABASE_MIGRATION_GUIDE.md](./docs/DATABASE_MIGRATION_GUIDE.md)
- [SETUP_INSTRUCTIONS.md](./docs/SETUP_INSTRUCTIONS.md)
- [PRISMA_QUERIES_EXAMPLES.md](./docs/PRISMA_QUERIES_EXAMPLES.md)
- [REFACTORING_SUMMARY.md](./docs/REFACTORING_SUMMARY.md)

---

## 🎯 Estimativa de Tempo

- Fase 1-2: 30 minutos
- Fase 3-4: 30 minutos
- Fase 5-6: 1-2 horas
- Fase 7: 1-2 horas (se aplicável)
- Fase 8: 1 hora
- Fase 9: 2-3 horas
- Fase 10: 4-8 horas
- Fase 11: 1-2 horas
- Fase 12: 1 hora
- Fase 13: 1-2 horas
- Fase 14: Contínuo

**Total Estimado: 15-25 horas**

---

## ✨ Notas Importantes

1. **Backup**: Sempre faça backup antes de migrar
2. **Testes**: Teste tudo em staging antes de produção
3. **Comunicação**: Comunique aos usuários sobre a mudança
4. **Suporte**: Tenha suporte disponível durante e após o deploy
5. **Rollback**: Tenha um plano de rollback em caso de problemas
6. **Documentação**: Mantenha documentação atualizada
7. **Monitoramento**: Monitore logs e performance após deploy

---

**Última atualização:** 27 de Novembro de 2024

**Status:** ✅ Pronto para implementação
