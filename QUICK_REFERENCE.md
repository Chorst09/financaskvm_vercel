# ⚡ Referência Rápida - FinancasNeon

Comandos mais usados para desenvolvimento e administração.

## 🚀 Início Rápido

```bash
# Setup inicial
npm install
npm run db:push
npm run create-admin
npm run dev
```

Acesse: http://localhost:3003

## 📋 Comandos Essenciais

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Iniciar servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run db:studio` | Abrir Prisma Studio |
| `npm run list-users` | Listar todos os usuários |
| `npm run create-admin` | Criar usuário admin |

## 📥 Importação de Dados

```bash
# 1. Ver usuários disponíveis
npm run list-users

# 2. Importar backup (automático)
./scripts/full-import.sh <USER_ID>

# OU manual
npm run import-backup backup.json <USER_ID>
npm run validate-import <USER_ID>
```

## 🗄️ Banco de Dados

```bash
# Aplicar mudanças do schema
npm run db:push

# Criar migration
npm run db:migrate

# Resetar banco (CUIDADO!)
npx prisma migrate reset

# Abrir interface visual
npm run db:studio
```

## 👥 Administração

```bash
# Criar admin
npm run create-admin

# Resetar senha
npm run reset-admin

# Listar usuários
npm run list-users

# Validar dados
npm run validate-import <USER_ID>
```

## 🔧 Desenvolvimento

```bash
# Verificar tipos
npm run typecheck

# Lint
npm run lint

# Instalar dependências
npm install

# Limpar node_modules
rm -rf node_modules && npm install
```

## 📁 Estrutura de Pastas

```
FinancasNeon/
├── src/
│   ├── app/              # Páginas e rotas
│   ├── components/       # Componentes React
│   ├── lib/             # Utilitários
│   └── hooks/           # Custom hooks
├── prisma/
│   └── schema.prisma    # Schema do banco
├── scripts/             # Scripts de automação
├── README/              # Documentação
└── public/              # Arquivos estáticos
```

## 🌐 URLs Importantes

- **Dev:** http://localhost:3003
- **Prisma Studio:** http://localhost:5555 (após `npm run db:studio`)
- **Produção:** https://seu-dominio.vercel.app

## 📚 Documentação Completa

- [Como Iniciar](./README/COMO_INICIAR.md)
- [Scripts Disponíveis](./README/SCRIPTS_DISPONIVEIS.md)
- [Importar Backup](./README/COMO_IMPORTAR_BACKUP.md)
- [Sistema de Licenças](./README/README_SISTEMA_LICENCAS.md)
- [Configurar Email](./README/CONFIGURAR_EMAIL.md)
- [Deploy Vercel](./README/DEPLOY_VERCEL.md)

## 🆘 Problemas Comuns

### Erro de conexão com banco

```bash
# Verificar .env
cat .env | grep DATABASE_URL

# Testar conexão
npx prisma db pull
```

### Erro de permissão em scripts

```bash
chmod +x scripts/*.sh
```

### Porta 3003 em uso

```bash
# Matar processo na porta
lsof -ti:3003 | xargs kill -9

# Ou usar outra porta
PORT=3004 npm run dev
```

### Limpar cache do Next.js

```bash
rm -rf .next
npm run dev
```

## 💡 Dicas Úteis

1. **Múltiplos terminais:** Rode `npm run dev` em um terminal e `npm run db:studio` em outro
2. **Hot reload:** O Next.js recarrega automaticamente ao salvar arquivos
3. **Logs:** Verifique o console do navegador e do terminal
4. **Backup:** Sempre faça backup antes de resetar o banco
5. **Git:** Commit frequentemente para não perder trabalho

## 🔐 Variáveis de Ambiente

Arquivo `.env` essencial:

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3003"
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
RESEND_API_KEY="..."
```

## 📊 Monitoramento

```bash
# Ver logs do servidor
npm run dev

# Ver logs do Prisma
npx prisma studio

# Ver logs de build
npm run build
```

---

**Dúvidas?** Consulte a [documentação completa](./README/) ou abra uma issue.
