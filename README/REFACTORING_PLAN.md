# 🔧 Plano de Refatoração Backend - FinancasZen

## 📊 Problemas Identificados

### 1. **Duplicação de Código**
- Hooks duplicados: `useVehicles` + `useVehiclesDB`, `useForecasts` + `useForecastsDB`, etc.
- Lógica de negócio espalhada entre hooks e APIs
- Tipos duplicados em `@/lib/types` e `@/lib/api-client`

### 2. **Estrutura de APIs Desorganizada**
- 40+ endpoints sem padronização
- Validação inconsistente
- Tratamento de erros não padronizado
- Falta de middleware centralizado

### 3. **Camada de Dados Confusa**
- Mistura localStorage + Database
- Mapeamento manual entre formatos
- Falta de repositórios/services

### 4. **Falta de Arquitetura Limpa**
- Business logic misturada com UI
- Sem separação de responsabilidades
- Falta de injeção de dependência

## 🎯 Nova Arquitetura Proposta

```
src/
├── server/                     # Backend isolado
│   ├── controllers/           # Controladores das APIs
│   ├── services/             # Lógica de negócio
│   ├── repositories/         # Acesso a dados
│   ├── middleware/           # Middleware compartilhado
│   ├── validators/           # Validação de dados
│   ├── types/               # Tipos do backend
│   └── utils/               # Utilitários do servidor
├── shared/                   # Código compartilhado
│   ├── types/               # Tipos compartilhados
│   ├── constants/           # Constantes
│   └── utils/               # Utilitários compartilhados
├── client/                  # Frontend (se necessário)
│   ├── hooks/               # Hooks React limpos
│   ├── components/          # Componentes UI
│   └── utils/               # Utilitários do cliente
└── lib/                     # Bibliotecas base
    ├── prisma.ts
    ├── auth.ts
    └── config.ts
```

## 🚀 Fases da Refatoração

### **Fase 1: Estrutura Base**
1. Criar nova estrutura de pastas
2. Configurar tipos compartilhados
3. Criar middleware base
4. Configurar validadores

### **Fase 2: Camada de Dados**
1. Criar repositórios para cada entidade
2. Padronizar queries Prisma
3. Implementar cache se necessário
4. Remover dependência localStorage

### **Fase 3: Camada de Serviços**
1. Extrair lógica de negócio dos hooks
2. Criar services para cada domínio
3. Implementar regras de negócio
4. Adicionar testes unitários

### **Fase 4: Camada de Controladores**
1. Refatorar todas as APIs
2. Padronizar responses
3. Implementar tratamento de erros
4. Adicionar documentação OpenAPI

### **Fase 5: Limpeza**
1. Remover código duplicado
2. Atualizar hooks do frontend
3. Migrar componentes se necessário
4. Testes de integração

## 📋 Checklist de Implementação

- [ ] Criar estrutura de pastas
- [ ] Definir tipos compartilhados
- [ ] Implementar middleware base
- [ ] Criar repositórios
- [ ] Implementar services
- [ ] Refatorar APIs
- [ ] Limpar hooks duplicados
- [ ] Testes e documentação