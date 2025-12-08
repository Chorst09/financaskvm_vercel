# 🛠️ Scripts Disponíveis

Este documento lista todos os scripts disponíveis no projeto e como usá-los.

## 📋 Índice

- [Desenvolvimento](#desenvolvimento)
- [Banco de Dados](#banco-de-dados)
- [Administração](#administração)
- [Importação de Dados](#importação-de-dados)
- [Validação](#validação)

---

## 🚀 Desenvolvimento

### Iniciar servidor de desenvolvimento

```bash
npm run dev
```

Inicia o servidor Next.js na porta 3003.

### Build de produção

```bash
npm run build
```

Cria a build otimizada para produção.

### Iniciar servidor de produção

```bash
npm start
```

Inicia o servidor em modo produção (após build).

### Verificar tipos TypeScript

```bash
npm run typecheck
```

Verifica erros de tipagem sem compilar.

### Lint

```bash
npm run lint
```

Executa o ESLint para verificar problemas no código.

---

## 🗄️ Banco de Dados

### Aplicar mudanças no schema

```bash
npm run db:push
```

Sincroniza o schema do Prisma com o banco de dados.

### Criar migration

```bash
npm run db:migrate
```

Cria uma nova migration baseada nas mudanças do schema.

### Abrir Prisma Studio

```bash
npm run db:studio
```

Abre interface visual para gerenciar o banco de dados.

### Seed do banco

```bash
npm run db:seed
```

Popula o banco com dados iniciais.

---

## 👥 Administração

### Criar usuário admin

```bash
npm run create-admin
```

Cria um novo usuário administrador.

**Uso interativo:**
- Solicita email e senha
- Cria usuário com role "admin"
- Define licença como "active"

### Resetar senha do admin

```bash
npm run reset-admin
```

Reseta a senha de um usuário admin existente.

### Resetar flag de primeiro login

```bash
npm run reset-first-login
```

Remove a flag de primeiro acesso de um usuário.

### Listar usuários

```bash
npm run list-users
```

Lista todos os usuários do sistema com:
- ID
- Email
- Nome
- Role
- Status
- Status da licença
- Data de criação

---

## 📥 Importação de Dados

### Importar backup

```bash
npm run import-backup <arquivo> <userId>
```

Importa dados de um arquivo JSON para o banco de dados.

**Parâmetros:**
- `<arquivo>`: Caminho do arquivo de backup (ex: backup.json)
- `<userId>`: ID do usuário que receberá os dados

**Exemplo:**
```bash
npm run import-backup backup.json cm4xqvwxe0000uxwz1234abcd
```

**O que é importado:**
- ✅ Contas bancárias
- ✅ Cartões de crédito
- ✅ Categorias personalizadas
- ✅ Transações
- ✅ Veículos
- ✅ Metas financeiras

**Documentação completa:** [COMO_IMPORTAR_BACKUP.md](./COMO_IMPORTAR_BACKUP.md)

### Script de importação completa

```bash
./scripts/full-import.sh <userId>
```

Executa o processo completo de importação:
1. Verifica arquivo de backup
2. Confirma operação
3. Importa dados
4. Valida importação
5. Mostra resumo

**Exemplo:**
```bash
./scripts/full-import.sh cm4xqvwxe0000uxwz1234abcd
```

### Script de teste de importação

```bash
./scripts/test-import.sh
```

Verifica se o backup existe e lista usuários disponíveis.

---

## ✅ Validação

### Validar importação

```bash
npm run validate-import <userId>
```

Valida os dados importados e mostra estatísticas.

**Parâmetros:**
- `<userId>`: ID do usuário para validar

**Exemplo:**
```bash
npm run validate-import cm4xqvwxe0000uxwz1234abcd
```

**O que é validado:**
- Quantidade de registros por tipo
- Totais de receitas e despesas
- Saldo calculado
- Transações sem categoria
- Transações sem conta/cartão
- Lista de contas bancárias
- Lista de cartões de crédito

---

## 🔧 Outros Scripts

### Testar OAuth do Google

```bash
npm run test-google-oauth
```

Testa a configuração do OAuth do Google.

### Genkit (IA)

```bash
# Modo desenvolvimento
npm run genkit:dev

# Modo watch (auto-reload)
npm run genkit:watch
```

Inicia o servidor Genkit para funcionalidades de IA.

---

## 📚 Fluxos Comuns

### Primeiro setup do projeto

```bash
# 1. Instalar dependências
npm install

# 2. Configurar banco de dados
npm run db:push

# 3. Criar usuário admin
npm run create-admin

# 4. Iniciar servidor
npm run dev
```

### Importar dados de backup

```bash
# 1. Listar usuários disponíveis
npm run list-users

# 2. Importar backup (opção automática)
./scripts/full-import.sh <USER_ID>

# OU importar manualmente
npm run import-backup backup.json <USER_ID>
npm run validate-import <USER_ID>
```

### Resetar banco e reimportar

```bash
# 1. Resetar banco
npx prisma migrate reset

# 2. Criar admin novamente
npm run create-admin

# 3. Importar dados
./scripts/full-import.sh <USER_ID>
```

### Deploy

```bash
# 1. Verificar tipos
npm run typecheck

# 2. Lint
npm run lint

# 3. Build
npm run build

# 4. Testar produção localmente
npm start
```

---

## 🆘 Solução de Problemas

### Erro: "Command not found"

Certifique-se de que está na raiz do projeto e que executou `npm install`.

### Erro: "Permission denied" em scripts .sh

Torne o script executável:
```bash
chmod +x scripts/nome-do-script.sh
```

### Erro: "User not found" na importação

Execute `npm run list-users` para ver os IDs corretos.

### Erro: "Database connection failed"

Verifique se:
1. O arquivo `.env` existe e tem `DATABASE_URL` configurado
2. O banco de dados está acessível
3. As credenciais estão corretas

### Erro: "Unique constraint failed"

Significa que os dados já existem. Opções:
1. Use `npx prisma migrate reset` para limpar o banco
2. Modifique os IDs no arquivo de backup
3. O script já usa `upsert` para evitar duplicatas

---

## 📖 Documentação Relacionada

- [Como Iniciar o Projeto](./COMO_INICIAR.md)
- [Como Importar Backup](./COMO_IMPORTAR_BACKUP.md)
- [Configurar Email](./CONFIGURAR_EMAIL.md)
- [Sistema de Licenças](./README_SISTEMA_LICENCAS.md)
- [Deploy na Vercel](./DEPLOY_VERCEL.md)

---

## 💡 Dicas

1. **Use tab completion**: A maioria dos shells suporta autocompletar com Tab
2. **Histórico de comandos**: Use ↑ e ↓ para navegar no histórico
3. **Scripts em paralelo**: Você pode rodar `npm run dev` em um terminal e `npm run db:studio` em outro
4. **Logs detalhados**: Adicione `--verbose` em comandos npm para mais informações
5. **Atalhos**: Crie aliases no seu shell para comandos frequentes

### Exemplo de aliases (.bashrc ou .zshrc):

```bash
alias ndev="npm run dev"
alias ndb="npm run db:studio"
alias nlist="npm run list-users"
alias nimport="npm run import-backup"
```

---

**Última atualização:** Dezembro 2024
