# 🚀 Guia Rápido - Gestão de Licenças

## 📋 Para Administradores

### Como criar uma licença manualmente

1. **Acesse o painel admin**
   ```
   http://localhost:3003/admin/users
   ```

2. **Encontre o usuário**
   - Use a busca ou filtros
   - Veja o status atual da licença

3. **Clique em "Licença"**
   - Botão ao lado do nome do usuário

4. **Preencha o formulário**
   - **Plano**: Escolha entre 30 dias, 12, 24 ou 36 meses
   - **Valor**: Confirme o valor (já vem preenchido)
   - **Observações**: Adicione notas sobre o pagamento

5. **Clique em "Criar Licença"**
   - Sistema gera chave única automaticamente
   - Usuário recebe email de confirmação
   - Status é atualizado para "active"

### Como aprovar um usuário

1. **Acesse**: http://localhost:3003/admin/users
2. **Filtre por**: "Pendentes"
3. **Clique em**: "Aprovar"
4. **Trial de 7 dias** é ativado automaticamente

### Como suspender um usuário

1. **Acesse**: http://localhost:3003/admin/users
2. **Encontre o usuário**
3. **Clique em**: "Suspender"
4. **Usuário perde acesso** imediatamente

### Como ver estatísticas

1. **Dashboard**: http://localhost:3003/admin
   - Total de usuários
   - Licenças ativas
   - Receita total e mensal
   - Licenças expirando

2. **Licenças**: http://localhost:3003/admin/licenses
   - Todas as licenças emitidas
   - Busca por usuário/email/chave
   - Estatísticas de receita

## 👤 Para Usuários

### Como verificar minha licença

1. **Acesse seu perfil**
   ```
   http://localhost:3003/profile
   ```

2. **Veja informações**
   - Status atual (Trial, Ativa, Expirada)
   - Dias restantes
   - Chave da licença
   - Histórico de licenças

### Como renovar licença

1. **Quando expirar**, você será redirecionado para:
   ```
   http://localhost:3003/license-expired
   ```

2. **Escolha um plano**
   - 30 dias: R$ 29,90
   - 12 meses: R$ 299,90 (mais popular)
   - 24 meses: R$ 499,90 (20% desconto)
   - 36 meses: R$ 699,90 (30% desconto)

3. **Clique em "Escolher Plano"**
   - Siga as instruções de pagamento
   - Aguarde confirmação

## 🔧 Para Desenvolvedores

### Criar licença via API

```bash
curl -X POST http://localhost:3003/api/admin/licenses \
  -H "Content-Type: application/json" \
  -H "Cookie: next-auth.session-token=SEU_TOKEN" \
  -d '{
    "userId": "clxxxxx",
    "planId": "clxxxxx",
    "paymentAmount": 299.90,
    "notes": "Pagamento via PIX"
  }'
```

### Verificar acesso do usuário

```bash
curl http://localhost:3003/api/user/check-access \
  -H "Authorization: Bearer USER_ID"
```

### Listar planos disponíveis

```bash
curl http://localhost:3003/api/license-plans
```

### Obter IDs dos planos

```bash
# Via Prisma Studio
npx prisma studio

# Ou via SQL
psql $DATABASE_URL -c "SELECT id, name, displayName, price FROM license_plans;"
```

## 📊 Planos Disponíveis

| ID | Nome | Duração | Preço |
|----|------|---------|-------|
| (ver no banco) | 30_days | 30 dias | R$ 29,90 |
| (ver no banco) | 12_months | 365 dias | R$ 299,90 |
| (ver no banco) | 24_months | 730 dias | R$ 499,90 |
| (ver no banco) | 36_months | 1095 dias | R$ 699,90 |

## 🎯 Fluxos Comuns

### Novo usuário

```
1. Usuário se registra
2. Status: pending, Trial: 7 dias
3. Admin aprova
4. Status: active, Trial ativo
5. Após 7 dias, trial expira
6. Status: expired
7. Usuário compra licença
8. Status: active, Licença ativa
```

### Renovação

```
1. Licença expira em 30 dias
2. Email de lembrete enviado
3. Licença expira em 7 dias
4. Email de alerta enviado
5. Licença expira
6. Status: expired
7. Usuário redirecionado para /license-expired
8. Usuário compra nova licença
9. Status: active
```

## 🔐 Permissões

### Admin
- ✅ Acesso total ao sistema
- ✅ Criar/editar/deletar licenças
- ✅ Aprovar/suspender usuários
- ✅ Ver estatísticas
- ✅ Não precisa de licença

### Usuário
- ✅ Acesso ao sistema (se aprovado e com licença válida)
- ✅ Ver próprio perfil
- ✅ Ver próprias licenças
- ❌ Não pode criar licenças
- ❌ Não pode ver outros usuários

## 📧 Emails Automáticos

O sistema envia emails automaticamente:

- ✅ Boas-vindas (ao registrar)
- ✅ Aprovação (quando admin aprova)
- ✅ Licença expirando (30 dias antes)
- ✅ Licença expirando (7 dias antes)
- ✅ Licença expirada
- ✅ Nova licença ativada

## 🆘 Problemas Comuns

### Usuário não consegue acessar

1. Verificar status: `pending`, `suspended`, ou `expired`
2. Verificar licença: expirada?
3. Aprovar usuário se necessário
4. Criar licença se necessário

### Licença não aparece

1. Verificar se foi criada no banco
2. Verificar se userId está correto
3. Verificar se planId está correto
4. Ver logs do servidor

### Email não chegou

1. Verificar configuração de email em `.env.local`
2. Verificar logs do servidor
3. Verificar spam
4. Reenviar manualmente se necessário

## 📝 Comandos Úteis

```bash
# Ver usuários no banco
npx prisma studio

# Recriar planos
npx tsx scripts/seed-license-plans.ts

# Ver logs do servidor
# (no terminal onde está rodando npm run dev)

# Testar cron job
curl -X GET http://localhost:3003/api/cron/check-licenses \
  -H "Authorization: Bearer $CRON_SECRET"
```

## 🎓 Próximos Passos

1. ✅ Testar fluxo completo
2. ✅ Configurar gateway de pagamento
3. ✅ Configurar emails
4. ✅ Testar em produção
5. ✅ Monitorar métricas
