# 🚀 Deploy no Vercel - Guia Completo

## ✅ Correções Aplicadas

1. **Adicionado script `postinstall`** no `package.json`:
   - Gera automaticamente o Prisma Client após instalação das dependências
   
2. **Atualizado `vercel.json`**:
   - Adicionado `buildCommand` para garantir geração do Prisma Client

## 📋 Variáveis de Ambiente Necessárias no Vercel

Acesse o painel do Vercel → Settings → Environment Variables e adicione:

### Obrigatórias:

```bash
# Database (PostgreSQL - Neon)
DATABASE_URL=postgresql://user:password@host/database?sslmode=require

# NextAuth
NEXTAUTH_URL=https://seu-dominio.vercel.app
NEXTAUTH_SECRET=gere-uma-chave-secreta-forte-aqui

# Cron Job Secret
CRON_SECRET=gere-outra-chave-secreta-aqui
```

### Opcionais (Google):

```bash
# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=sua-chave-aqui

# Google OAuth (para backup no Drive)
NEXT_PUBLIC_GOOGLE_API_KEY=sua-chave-aqui
NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID=seu-client-id-aqui
NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu-client-id-aqui
```

## 🔑 Como Gerar as Chaves Secretas

```bash
# No terminal, execute:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Execute duas vezes para gerar `NEXTAUTH_SECRET` e `CRON_SECRET`.

## 🗄️ Configuração do Banco de Dados (Neon)

1. Acesse [Neon](https://neon.tech)
2. Crie um novo projeto
3. Copie a `DATABASE_URL` (deve incluir `?sslmode=require`)
4. Cole no Vercel como variável de ambiente

## 📝 Passos para Deploy

1. **Commit e Push das alterações**:
   ```bash
   git add package.json vercel.json
   git commit -m "fix: adiciona prisma generate no build"
   git push
   ```

2. **Configure as variáveis de ambiente no Vercel**

3. **Faça o redeploy**:
   - O Vercel detectará automaticamente o push
   - Ou force um redeploy no painel

## ⚠️ Importante

- A `DATABASE_URL` deve incluir `?sslmode=require` para conexões SSL
- O `NEXTAUTH_URL` deve ser a URL de produção (https://seu-dominio.vercel.app)
- Não use `localhost` nas variáveis de produção

## 🔍 Verificação

Após o deploy, verifique:
- ✅ Build concluído com sucesso
- ✅ Prisma Client gerado
- ✅ Rotas de API funcionando
- ✅ Autenticação funcionando

## 🆘 Troubleshooting

Se ainda houver erro:

1. **Verifique os logs do build no Vercel**
2. **Confirme que todas as variáveis de ambiente estão definidas**
3. **Teste a conexão com o banco de dados**
4. **Verifique se o Prisma schema está correto**
