# Configurar CRON_SECRET no Vercel

## Status Atual
✅ Endpoint do cron está funcionando: `/api/cron/check-licenses`
✅ Proteção de autenticação está ativa
⚠️ Precisa configurar a variável `CRON_SECRET`

## Como Configurar

### Passo 1: Gerar um Token Secreto

Execute no terminal:
```bash
openssl rand -hex 32
```

**Exemplo de saída**:
```
a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2
```

Copie esse token gerado.

### Passo 2: Adicionar no Vercel

1. Acesse: https://vercel.com/chorstconsult-6872s-projects/financas-neon
2. Vá em **Settings** → **Environment Variables**
3. Clique em **Add New**
4. Preencha:
   - **Name**: `CRON_SECRET`
   - **Value**: Cole o token gerado no Passo 1
   - **Environment**: Selecione **Production**, **Preview** e **Development**
5. Clique em **Save**

### Passo 3: Fazer Redeploy

Após adicionar a variável, faça um novo deploy:
```bash
vercel --prod --force --yes
```

Ou simplesmente faça um novo commit e push para o GitHub (se tiver CI/CD configurado).

## Testar o Cron

### Opção 1: Teste Manual com Token

Depois de configurar, teste com:
```bash
curl -X GET \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  https://financas-neon.vercel.app/api/cron/check-licenses
```

**Resposta esperada** (sucesso):
```json
{
  "success": true,
  "processed": {
    "licensesExpiringSoon": 0,
    "licensesExpiring30Days": 0,
    "expiredLicenses": 0,
    "trialsExpiring5Days": 0,
    "trialsExpiringSoon": 0,
    "expiredTrials": 0
  }
}
```

### Opção 2: Aguardar Execução Automática

O cron roda automaticamente todos os dias às **9h UTC** (6h da manhã no Brasil).

Você pode verificar os logs no Vercel:
1. Acesse: https://vercel.com/chorstconsult-6872s-projects/financas-neon
2. Vá em **Deployments** → Clique no deployment mais recente
3. Vá em **Functions** → Procure por `/api/cron/check-licenses`
4. Veja os logs de execução

## Verificar se Está Funcionando

### No Vercel Dashboard

1. Acesse: https://vercel.com/chorstconsult-6872s-projects/financas-neon
2. Vá em **Cron Jobs** (menu lateral)
3. Você verá:
   - ✅ Status: Active
   - 📅 Schedule: 0 9 * * * (diariamente às 9h UTC)
   - 🔗 Path: /api/cron/check-licenses
   - 📊 Last execution
   - 📈 Success rate

### Logs de Execução

Após a primeira execução (ou teste manual), você verá nos logs:
```
✅ Email enviado para usuario@email.com
📊 Processados: 2 trials expirando em 5 dias
📊 Processados: 1 trial expirando em 7 dias
```

## Alternativa: Executar Sem Token (Desenvolvimento)

Se você quiser testar localmente sem token, pode comentar temporariamente a verificação no arquivo:

`src/app/api/cron/check-licenses/route.ts`

```typescript
// Comentar estas linhas temporariamente:
// const authHeader = request.headers.get('authorization');
// if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
//   return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
// }
```

**⚠️ IMPORTANTE**: Não faça deploy com essa verificação comentada! É apenas para testes locais.

## Resumo

1. ✅ Gerar token: `openssl rand -hex 32`
2. ✅ Adicionar `CRON_SECRET` no Vercel
3. ✅ Fazer redeploy
4. ✅ Testar manualmente ou aguardar execução automática
5. ✅ Verificar logs no Vercel

## Próximos Passos

Após configurar o `CRON_SECRET`:
- [ ] Sistema enviará emails automáticos diariamente
- [ ] Usuários receberão avisos 7, 5, 3, 2, 1 dia antes do trial expirar
- [ ] Trials expirados terão status atualizado automaticamente
- [ ] Você pode monitorar tudo pelo dashboard do Vercel

---

**Nota**: O cron job do Vercel é gratuito e confiável. Ele executará automaticamente sem necessidade de serviços externos.
