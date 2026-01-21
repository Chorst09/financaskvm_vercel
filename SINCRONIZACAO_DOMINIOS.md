# 🔄 Sincronização de Dados Entre Domínios

## Objetivo
Sincronizar dados entre:
- `www.financaszen.com.br` (domínio principal)
- `https://financas-neon.vercel.app/` (Vercel)

## Configuração Atual

### Banco de Dados
- **Tipo**: PostgreSQL (Neon)
- **URL**: `postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb`
- **Status**: ✅ Centralizado na nuvem

### Domínios
1. **www.financaszen.com.br**
   - Domínio customizado
   - NEXTAUTH_URL: `https://www.financaszen.com.br`

2. **financas-neon.vercel.app**
   - Domínio Vercel
   - NEXTAUTH_URL: Precisa ser atualizado

## Problema Identificado

O `NEXTAUTH_URL` está configurado apenas para `www.financaszen.com.br`. Isso pode causar problemas de autenticação no Vercel.

## Solução

### 1. Verificar Variáveis de Ambiente no Vercel

Acesse: https://vercel.com/dashboard

1. Selecione o projeto `FinancasNeon`
2. Vá para **Settings** → **Environment Variables**
3. Verifique se as seguintes variáveis estão configuradas:

```
DATABASE_URL=postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require

NEXTAUTH_SECRET=f5SPbas+2lBHoCeaoQo/RgmkyN8KAyEkQQfnrTACtJM=

NEXTAUTH_URL=https://www.financaszen.com.br

GOOGLE_CLIENT_ID=207042846897-fjn2at00nh2kduv7d4dm83elmevu9qor.apps.googleusercontent.com

GOOGLE_CLIENT_SECRET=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
```

### 2. Adicionar Domínio Vercel ao NextAuth

Se quiser que o Vercel também funcione como domínio alternativo:

```
NEXTAUTH_URL=https://www.financaszen.com.br
NEXTAUTH_URL_INTERNAL=https://financas-neon.vercel.app
```

Ou usar ambos:

```
NEXTAUTH_URL=https://www.financaszen.com.br,https://financas-neon.vercel.app
```

### 3. Configurar Google OAuth para Ambos Domínios

No Google Cloud Console:

1. Vá para **APIs & Services** → **Credentials**
2. Selecione o OAuth 2.0 Client ID
3. Em **Authorized redirect URIs**, adicione:
   - `https://www.financaszen.com.br/api/auth/callback/google`
   - `https://financas-neon.vercel.app/api/auth/callback/google`

### 4. Verificar Sincronização de Dados

Como ambos os domínios apontam para o **mesmo banco de dados**, os dados serão sincronizados automaticamente:

- ✅ Usuários criados em um domínio aparecem no outro
- ✅ Transações, previsões, etc. são compartilhadas
- ✅ Planos de licença são os mesmos
- ✅ Configurações de branding são compartilhadas

## Checklist de Sincronização

- [ ] Verificar `DATABASE_URL` no Vercel
- [ ] Verificar `NEXTAUTH_SECRET` no Vercel
- [ ] Verificar `NEXTAUTH_URL` no Vercel
- [ ] Adicionar ambos os domínios ao Google OAuth
- [ ] Testar login em ambos os domínios
- [ ] Testar criação de dados em um domínio e verificar no outro
- [ ] Testar logo/branding em ambos os domínios

## Teste de Sincronização

### 1. Criar Usuário em www.financaszen.com.br
```
Email: teste@example.com
Senha: Teste@123
```

### 2. Fazer Login em financas-neon.vercel.app
- Usar as mesmas credenciais
- Verificar se os dados aparecem

### 3. Criar Transação em Vercel
- Criar uma transação
- Voltar para www.financaszen.com.br
- Verificar se a transação aparece

## Variáveis de Ambiente Necessárias

```env
# Banco de Dados (MESMO para ambos)
DATABASE_URL=postgresql://...

# NextAuth
NEXTAUTH_SECRET=...
NEXTAUTH_URL=https://www.financaszen.com.br

# Google OAuth
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# Outros
NEXT_PUBLIC_STACK_PROJECT_ID=...
NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=...
STACK_SECRET_SERVER_KEY=...
STACK_AUTH_JWKS_URL=...
```

## Próximos Passos

1. ✅ Verificar variáveis no Vercel
2. ✅ Atualizar Google OAuth
3. ✅ Fazer deploy no Vercel
4. ✅ Testar sincronização
5. ✅ Monitorar logs

## Troubleshooting

### Problema: Login não funciona em um domínio
**Solução**: Verificar `NEXTAUTH_URL` e `NEXTAUTH_SECRET`

### Problema: Dados não sincronizam
**Solução**: Verificar se `DATABASE_URL` é o mesmo em ambos

### Problema: Google OAuth falha
**Solução**: Adicionar ambos os domínios em Google Cloud Console

## Referências

- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Neon Database](https://neon.tech/)
- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)
