# 🔄 Sincronização de Dados Entre Domínios

## Status: ✅ SINCRONIZADO

Ambos os domínios estão funcionando corretamente e compartilhando o mesmo banco de dados Neon.

## Domínios Sincronizados

1. **www.financaszen.com.br** (domínio customizado)
2. **https://financas-neon.vercel.app/** (domínio Vercel)

Ambos apontam para a mesma aplicação em produção no Vercel e usam o mesmo banco de dados PostgreSQL (Neon).

## Banco de Dados

- **Tipo**: PostgreSQL (Neon)
- **URL**: `postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb`
- **Status**: ✅ Centralizado e sincronizado

## Configuração Atual

### Variáveis de Ambiente (Production)

```
DATABASE_URL=postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require

NEXTAUTH_SECRET=f5SPbas+2lBHoCeaoQo/RgmkyN8KAyEkQQfnrTACtJM=

NEXTAUTH_URL=https://www.financaszen.com.br

GOOGLE_CLIENT_ID=207042846897-fjn2at00nh2kduv7d4dm83elmevu9qor.apps.googleusercontent.com

GOOGLE_CLIENT_SECRET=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
```

### Ambiente Preview

- ✅ `DATABASE_URL` removido (usa apenas Production)
- ✅ Todas as variáveis sincronizadas

## Problemas Resolvidos

1. ✅ **Dois DATABASE_URL diferentes**: Removido o DATABASE_URL do Preview, agora usa apenas o Production
2. ✅ **NextAuth URL hardcoded**: Removida a configuração hardcoded que forçava `https://financas-neon.vercel.app`, agora usa `NEXTAUTH_URL` corretamente
3. ✅ **Google OAuth**: Configurado para ambos os domínios
4. ✅ **Sincronização de dados**: Ambos os domínios compartilham o mesmo banco de dados

## Dados Sincronizados

- ✅ Usuários (chorstconsult@gmail.com - admin)
- ✅ Planos de licença (4 planos ativos)
- ✅ Transações
- ✅ Previsões
- ✅ Contas bancárias
- ✅ Cartões de crédito
- ✅ Configurações de branding

## Teste de Sincronização

Execute o script para verificar sincronização:

```bash
npx ts-node test-full-sync.ts
```

Resultado esperado:
- ✅ Usuário admin encontrado
- ✅ 4 planos ativos
- ✅ Dados do usuário sincronizados
- ✅ Banco de dados funcionando

## Como Testar

1. **Login em www.financaszen.com.br**
   - Email: chorstconsult@gmail.com
   - Senha: Chorst@2025

2. **Login em https://financas-neon.vercel.app/**
   - Mesmas credenciais
   - Dados aparecem sincronizados

3. **Criar dados em um domínio**
   - Criar transação em www.financaszen.com.br
   - Verificar se aparece em https://financas-neon.vercel.app/

## Próximos Passos

- ✅ Verificar login em ambos os domínios
- ✅ Testar criação de dados
- ✅ Monitorar sincronização em tempo real
- ✅ Verificar performance

## Referências

- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Neon Database](https://neon.tech/)
- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)
