# FinançasKVM - Aplicação de Gestão Financeira

Aplicação web moderna para gestão de finanças pessoais e empresariais, construída com Next.js, React e PostgreSQL.

> Produção atual: **servidor SSH + PM2 + PostgreSQL**, em [financaszen.com.br](https://financaszen.com.br).
> Consulte [o procedimento de publicação por SSH](docs/ssh-deployment.md).

## 🎯 Características

- 📊 Dashboard com gráficos e análises financeiras
- 💳 Gestão de cartões de crédito
- 📈 Rastreamento de despesas e receitas
- 🔐 Autenticação segura com NextAuth.js
- 🌙 Suporte a tema claro/escuro
- 📱 Interface responsiva
- 🔄 Sincronização com Google Drive
- 💰 Integração com MercadoPago

## 🛠️ Stack Tecnológico

### Frontend
- **Next.js 16** - Framework React com SSR
- **React 18.3** - Biblioteca UI
- **TypeScript 5.9** - Type safety
- **Tailwind CSS** - Estilização
- **Radix UI** - Componentes acessíveis
- **Framer Motion** - Animações

### Backend
- **Next.js API Routes** - Backend serverless
- **Prisma ORM** - Gerenciamento de banco de dados
- **NextAuth.js** - Autenticação

### Banco de Dados
- **PostgreSQL** - Banco de dados relacional (runtime atual)
- **Neon** - PostgreSQL serverless (opção recomendada para Vercel)
- **Cloudflare D1** - planejado para fase de migração

### Serviços Externos
- **Google OAuth** - Autenticação social
- **Google Drive API** - Sincronização de arquivos
- **Google Maps API** - Localização
- **Resend** - Envio de emails
- **MercadoPago** - Processamento de pagamentos
- **Google Genkit** - IA e automação

## 📦 Instalação

### Pré-requisitos
- Node.js 20+
- npm ou yarn
- PostgreSQL 14+ (ou acesso a banco PostgreSQL)

### Desenvolvimento Local

```bash
# Clonar repositório
git clone https://github.com/[seu-usuario]/[seu-repo].git
cd financaskvm

# Instalar dependências
npm ci --legacy-peer-deps

# Configurar variáveis de ambiente
cp .env.local.example .env.local
# Editar .env.local com suas credenciais

# Executar migrações do banco
npx prisma migrate dev

# Iniciar servidor de desenvolvimento
npm run dev
```

Acesse http://localhost:3003

### Produção

Veja [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md) para instruções completas de deploy.
Para Vercel com plano de migração para D1, veja [docs/VERCEL_D1_PREPARACAO.md](./docs/VERCEL_D1_PREPARACAO.md).

```bash
# Build
npm run build

# Iniciar servidor
npm start
```

## 🗄️ Banco de Dados

### Migrações

```bash
# Criar nova migração
npx prisma migrate dev --name [nome-da-migracao]

# Aplicar migrações
npx prisma migrate deploy

# Sincronizar schema (desenvolvimento)
npx prisma db push

# Abrir Prisma Studio
npx prisma studio
```

### Seed (Dados Iniciais)

```bash
# Executar seed
npm run db:seed

# Seed simplificado
npx prisma db seed
```

## 🔐 Autenticação

### Google OAuth

1. Criar projeto no [Google Cloud Console](https://console.cloud.google.com)
2. Configurar OAuth 2.0 credentials
3. Adicionar URLs autorizadas:
   - Desenvolvimento: `http://localhost:3003`
   - Produção: `https://seu-dominio.com`
4. Adicionar `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` em `.env.local`

### NextAuth

- Secret gerado com: `openssl rand -base64 32`
- Configurado em `src/app/api/auth/[...nextauth]/route.ts`

## 📝 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev              # Iniciar servidor dev
npm run genkit:dev       # Iniciar Genkit dev
npm run genkit:watch     # Genkit com watch mode

# Build e Deploy
npm run build            # Build para produção
npm start                # Iniciar servidor produção
npm run vercel-build     # Build para Vercel

# Banco de Dados
npm run db:push          # Sincronizar schema
npm run db:migrate       # Criar migração
npm run db:seed          # Executar seed
npm run db:studio        # Abrir Prisma Studio

# Admin
npm run create-admin     # Criar usuário admin
npm run reset-admin      # Resetar admin
npm run reset-password   # Resetar senha de usuário

# Qualidade
npm run lint             # Executar linter
npm run typecheck        # Verificar tipos TypeScript
```

## 🐳 Docker

### Build

```bash
docker build -t financaskvm:latest .
```

### Executar

```bash
docker run -d \
  --name financaskvm \
  -p 3000:3000 \
  --env-file .env.production \
  financaskvm:latest
```

## 🚀 Deploy

Para o container no painel ICP/Integrator, consulte [docs/icp-deployment.md](docs/icp-deployment.md). Use o Dockerfile da raiz. As instruções abaixo de Vercel/KVM são históricas; não as execute para o ICP.

### GitHub Actions

O repositório inclui workflow automático em `.github/workflows/deploy-kvm.yml` que:
1. Faz checkout do código
2. Instala dependências
3. Executa migrações
4. Faz build
5. Reinicia aplicação com PM2

**Secrets necessários no GitHub:**
- `KVM_HOST` - IP do servidor
- `KVM_USER` - Usuário SSH
- `KVM_SSH_KEY` - Chave privada SSH

### Migração para Novo Servidor

Veja [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md) para instruções passo a passo.

Quick start:
```bash
./deploy-new-server.sh
```

## 📁 Estrutura do Projeto

```
src/
├── app/                 # Next.js app directory
│   ├── api/            # API routes
│   ├── (auth)/         # Páginas de autenticação
│   ├── dashboard/      # Dashboard principal
│   └── ...
├── components/         # Componentes React
│   ├── ui/            # Componentes UI reutilizáveis
│   ├── forms/         # Formulários
│   └── ...
├── hooks/             # Custom React hooks
├── lib/               # Utilitários e helpers
├── server/            # Lógica backend
│   ├── controllers/   # Controladores
│   ├── services/      # Serviços de negócio
│   └── repositories/  # Acesso a dados
└── shared/            # Tipos e constantes compartilhadas

prisma/
├── schema.prisma      # Schema do banco
└── migrations/        # Histórico de migrações

public/               # Arquivos estáticos
```

## 🔧 Configuração

### Variáveis de Ambiente

Veja `.env.local.example` e `.env.production.example` para referência completa.

**Essenciais:**
- `DATABASE_URL` - String de conexão PostgreSQL
- `NEXTAUTH_URL` - URL da aplicação
- `NEXTAUTH_SECRET` - Secret para NextAuth
- `GOOGLE_CLIENT_ID` - Google OAuth ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth Secret

### Next.js Config

Veja `next.config.js` para:
- Headers de segurança
- Configuração de imagens remotas
- Variáveis de ambiente públicas

## 🧪 Testes

```bash
# Executar testes (quando configurado)
npm test

# Testes com coverage
npm test -- --coverage
```

## 📊 Monitoramento

### PM2

```bash
# Ver status
pm2 status

# Ver logs
pm2 logs financaskvm

# Monitorar em tempo real
pm2 monit
```

### Logs

- PM2 Error: `./logs/error.log`
- PM2 Output: `./logs/out.log`
- Nginx: `/var/log/nginx/error.log`

## 🆘 Troubleshooting

### ChunkLoadError
```bash
rm -rf .next
npm run build
pm2 restart financaskvm
```

### Erro de Conexão com Banco
```bash
# Verificar string de conexão
echo $DATABASE_URL

# Testar conexão
psql $DATABASE_URL -c "SELECT 1"
```

### Porta 3000 em uso
```bash
lsof -i :3000
kill -9 [PID]
```

## 📞 Suporte

Para problemas ou dúvidas:
1. Verificar logs: `pm2 logs financaskvm`
2. Consultar [MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md)
3. Verificar variáveis de ambiente

## 📄 Licença

Proprietary - Todos os direitos reservados

## 👤 Autor

Desenvolvido para FinançasKVM

---

**Última atualização:** Março 2026
# Deploy automático configurado - Sat Nov 21 16:53:06 -03 2026
# Teste deploy automático - 17:25:04
