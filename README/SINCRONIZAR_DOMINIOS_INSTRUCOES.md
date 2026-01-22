# 🔄 Instruções para Sincronizar www.financaszen.com.br com Vercel

## Problema Identificado

`www.financaszen.com.br` está apontando para um servidor diferente que:
- ❌ Não tem as últimas mudanças
- ❌ Não aceita a senha `Chorst@2025`
- ❌ Não tem os planos atualizados

## Solução

O domínio customizado precisa apontar para o Vercel. Siga os passos:

### 1. Acessar Vercel Dashboard

1. Vá para: https://vercel.com/dashboard
2. Selecione o projeto `FinancasNeon`
3. Clique em **Settings** → **Domains**

### 2. Adicionar Domínio Customizado

1. Clique em **Add Domain**
2. Digite: `www.financaszen.com.br`
3. Clique em **Add**

### 3. Configurar DNS

Vercel vai mostrar as instruções de DNS. Você precisa:

1. Ir ao seu provedor de domínio (GoDaddy, Namecheap, etc.)
2. Adicionar um registro CNAME:
   - **Nome**: `www`
   - **Valor**: `cname.vercel-dns.com.`

Ou se for o domínio raiz (`financaszen.com.br`):
   - **Nome**: `@` ou deixar em branco
   - **Tipo**: `A`
   - **Valor**: `76.76.19.165`

### 4. Verificar Variáveis de Ambiente no Vercel

1. Em **Settings** → **Environment Variables**, verifique:

```
DATABASE_URL=postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require

NEXTAUTH_SECRET=f5SPbas+2lBHoCeaoQo/RgmkyN8KAyEkQQfnrTACtJM=

NEXTAUTH_URL=https://www.financaszen.com.br

GOOGLE_CLIENT_ID=207042846897-fjn2at00nh2kduv7d4dm83elmevu9qor.apps.googleusercontent.com

GOOGLE_CLIENT_SECRET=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
```

### 5. Aguardar Propagação DNS

- Pode levar de 5 minutos a 48 horas
- Verifique o status em: https://vercel.com/dashboard/project/FinancasNeon/settings/domains

### 6. Testar Sincronização

Após o domínio estar ativo:

1. Acesse: https://www.financaszen.com.br
2. Faça login com: `chorstconsult@gmail.com` / `Chorst@2025`
3. Verifique se:
   - ✅ Os 4 planos aparecem
   - ✅ Os cards de totais em transações aparecem
   - ✅ O filtro de receitas/despesas funciona
   - ✅ As linhas das previsões estão compactas
   - ✅ O logo aparece na sidebar

## Dados Sincronizados

Como ambos os domínios usam o **mesmo banco de dados** (Neon PostgreSQL):

- ✅ Usuários
- ✅ Transações
- ✅ Previsões
- ✅ Planos de licença
- ✅ Configurações de branding
- ✅ Todos os dados

## Checklist

- [ ] Domínio customizado adicionado no Vercel
- [ ] Registros DNS configurados no provedor
- [ ] Variáveis de ambiente verificadas
- [ ] DNS propagado (verificar em https://www.whatsmydns.net/)
- [ ] Login funciona em www.financaszen.com.br
- [ ] Dados aparecem corretamente
- [ ] Planos aparecem
- [ ] Mudanças recentes aparecem

## Troubleshooting

### Domínio não funciona após 48 horas

1. Verifique os registros DNS:
   ```bash
   nslookup www.financaszen.com.br
   ```

2. Verifique se o CNAME está correto:
   ```bash
   dig www.financaszen.com.br CNAME
   ```

### Login não funciona

1. Verifique `NEXTAUTH_URL` no Vercel
2. Verifique `NEXTAUTH_SECRET`
3. Verifique se o Google OAuth está configurado para o domínio

### Dados não aparecem

1. Verifique `DATABASE_URL` no Vercel
2. Teste a conexão com o banco:
   ```bash
   psql postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb
   ```

## Próximos Passos

1. Configurar o domínio customizado no Vercel
2. Aguardar propagação DNS
3. Testar sincronização
4. Remover o servidor antigo (se houver)

## Suporte

Se precisar de ajuda:
- Vercel Docs: https://vercel.com/docs/concepts/projects/domains
- NextAuth Docs: https://next-auth.js.org/
- Neon Docs: https://neon.tech/docs/
