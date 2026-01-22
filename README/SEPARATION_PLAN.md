# 🔄 Plano de Separação Frontend/Backend

## 📁 Nova Estrutura Proposta

```
financas-zen/
├── backend/                 # 🔧 API Backend (Node.js/Express)
│   ├── src/
│   │   ├── controllers/     # Controladores das rotas
│   │   ├── services/        # Lógica de negócio
│   │   ├── repositories/    # Acesso aos dados
│   │   ├── middleware/      # Middleware (auth, cors, etc)
│   │   ├── routes/          # Definição das rotas
│   │   ├── types/           # Tipos TypeScript
│   │   ├── utils/           # Utilitários
│   │   ├── config/          # Configurações
│   │   └── app.ts           # App principal
│   ├── prisma/              # Schema e migrações
│   ├── tests/               # Testes do backend
│   ├── docs/                # Documentação da API
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
│
└── frontend/                # 🎨 Frontend (Next.js/React)
    ├── src/
    │   ├── app/             # Next.js App Router (só páginas)
    │   ├── components/      # Componentes React
    │   ├── hooks/           # Hooks customizados
    │   ├── lib/             # Utilitários do frontend
    │   ├── types/           # Tipos do frontend
    │   └── styles/          # Estilos
    ├── public/              # Assets estáticos
    ├── tests/               # Testes do frontend
    ├── package.json
    ├── next.config.js
    └── .env.local
```

## 🚀 Tecnologias

### **Backend:**
- **Framework**: Express.js (mais flexível que Next.js API)
- **Database**: Prisma + PostgreSQL (mantém atual)
- **Auth**: JWT + NextAuth (adaptado)
- **Validation**: Zod
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest + Supertest

### **Frontend:**
- **Framework**: Next.js 14+ (App Router)
- **UI**: React + shadcn/ui (mantém atual)
- **State**: React Query/TanStack Query
- **Forms**: React Hook Form + Zod
- **Testing**: Jest + Testing Library

## 📋 Fases da Migração

### **Fase 1: Preparação (1-2 dias)**
1. Criar estrutura de pastas
2. Configurar backend Express
3. Migrar Prisma para backend
4. Configurar CORS e middleware básico

### **Fase 2: Migração das APIs (3-4 dias)**
1. Migrar APIs por domínio:
   - Auth & Users
   - Vehicles & Expenses
   - Forecasts & Analytics
   - Transactions & Bank Accounts
2. Implementar validação e tratamento de erros
3. Adicionar documentação Swagger

### **Fase 3: Refatoração do Frontend (2-3 dias)**
1. Limpar Next.js (remover pasta api/)
2. Configurar cliente HTTP (axios/fetch)
3. Migrar hooks para React Query
4. Atualizar componentes

### **Fase 4: Testes e Deploy (1-2 dias)**
1. Configurar testes
2. Setup de CI/CD
3. Deploy separado
4. Configurar domínios

## 🔧 Configuração de Comunicação

### **URLs:**
- **Backend**: `https://api.financaszen.com.br`
- **Frontend**: `https://app.financaszen.com.br`

### **Autenticação:**
- JWT tokens
- Refresh tokens
- CORS configurado

### **Ambiente de Desenvolvimento:**
- **Backend**: `http://localhost:3001`
- **Frontend**: `http://localhost:3000`