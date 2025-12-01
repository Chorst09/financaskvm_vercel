# Configurar Vercel para Deploy Automático

## ✅ Código Enviado para GitHub

O código foi enviado com sucesso para:
**https://github.com/Chorst09/FinancasNeon**

## 🚀 Configurar Vercel

### Opção 1: Criar Novo Projeto no Vercel

1. Acesse: https://vercel.com/new
2. Clique em **"Import Git Repository"**
3. Procure por **"FinancasNeon"**
4. Clique em **"Import"**
5. Configure as variáveis de ambiente (veja abaixo)
6. Clique em **"Deploy"**

### Opção 2: Atualizar Projeto Existente

Se você já tem um projeto no Vercel:

1. Acesse: https://vercel.com/dashboard
2. Clique no projeto **"gestao-fin-bk-neon"**
3. Vá em **Settings** > **Git**
4. Em **"Git Repository"**, clique em **"Disconnect"**
5. Clique em **"Connect Git Repository"**
6. Selecione **"FinancasNeon"**
7. Clique em **"Connect"**

## 🔐 Variáveis de Ambiente no Vercel

Configure estas variáveis em **Settings** > **Environment Variables**:

### Obrigatórias

```env
DATABASE_URL=postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require

NEXTAUTH_URL=https://seu-dominio.vercel.app
NEXTAUTH_SECRET=USyQP2DICrL6N1B+Ruq1+9bAKZ/3n+jWg7mNxl4dhKU

GOOGLE_CLIENT_ID=207042846897-c611itcr6vpq7lk7oqu862ou4ienoubu.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
```

### Opcionais

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E
NEXT_PUBLIC_GOOGLE_API_KEY=AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E
NEXT_PUBLIC_GOOGLE_CLIENT_ID=207042846897-c611itcr6vpq7lk7oqu862ou4ienoubu.apps.googleusercontent.com

OPENAI_API_KEY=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
```

## ⚙️ Configurações Importantes

### Build Settings

- **Framework Preset**: Next.js
- **Build Command**: `npm run build` (ou deixe em branco para usar o padrão)
- **Output Directory**: `.next` (padrão)
- **Install Command**: `npm install`

### Root Directory

Se o projeto estiver na raiz, deixe em branco.

### Node.js Version

Recomendado: **20.x** (ou a versão que você está usando)

## 🔄 Deploy Automático

Após configurar, o Vercel fará deploy automático sempre que você fizer push para a branch `main`:

```bash
git add .
git commit -m "sua mensagem"
git push origin main
```

## 🌐 Atualizar URLs no Google Cloud Console

Após o deploy, você terá uma URL do Vercel (ex: `https://financas-neon.vercel.app`).

Atualize no Google Cloud Console:

1. Acesse: https://console.cloud.google.com/apis/credentials
2. Clique no seu OAuth 2.0 Client ID
3. Adicione nas **Authorized JavaScript origins**:
   ```
   https://seu-dominio.vercel.app
   ```
4. Adicione nas **Authorized redirect URIs**:
   ```
   https://seu-dominio.vercel.app/api/auth/callback/google
   ```

## ✅ Verificar Deploy

Após o deploy:

1. Acesse sua URL do Vercel
2. Teste o login
3. Verifique se o modal aparece
4. Teste a conexão com Google Drive

## 🐛 Troubleshooting

### Deploy falhou

- Verifique os logs no Vercel
- Certifique-se de que todas as variáveis de ambiente estão configuradas
- Verifique se o `DATABASE_URL` está correto

### Erro de autenticação

- Verifique se `NEXTAUTH_URL` está correto (deve ser a URL do Vercel)
- Verifique se as URLs estão configuradas no Google Cloud Console

### Modal não aparece

- Verifique os logs do navegador (F12)
- Certifique-se de que o código foi deployado corretamente
- Limpe o cache do navegador

## 📝 Comandos Úteis

### Fazer deploy manual

```bash
# Instalar Vercel CLI (se não tiver)
npm i -g vercel

# Fazer deploy
vercel --prod
```

### Ver logs

```bash
vercel logs
```

### Ver domínios

```bash
vercel domains ls
```

## 🎯 Próximos Passos

1. [ ] Configurar Vercel para usar repositório FinancasNeon
2. [ ] Adicionar variáveis de ambiente
3. [ ] Fazer primeiro deploy
4. [ ] Atualizar URLs no Google Cloud Console
5. [ ] Testar aplicação em produção
6. [ ] Configurar domínio customizado (opcional)

---

**Status**: Código enviado para GitHub ✅  
**Próximo**: Configurar Vercel para fazer deploy automático
