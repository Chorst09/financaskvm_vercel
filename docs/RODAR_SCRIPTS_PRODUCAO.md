# 🚀 Como Rodar os Scripts de Produção

## 📍 Onde Rodar?

**No seu computador local**, no terminal, dentro da pasta do projeto.

---

## 🎯 Método 1: Script Automático (Mais Fácil)

### Passo 1: Obter DATABASE_URL

1. Acesse: https://console.neon.tech
2. Selecione seu projeto
3. Copie a **Connection string**

### Passo 2: Executar Script

No terminal:

```bash
# 1. Definir a URL do banco
export DATABASE_URL="postgresql://usuario:senha@host.neon.tech/neondb?sslmode=require"

# 2. Rodar o script automático
bash scripts/setup-production.sh
```

✅ **Pronto!** O script faz tudo automaticamente:
- Cria as tabelas
- Cria os planos de licença
- Cria o usuário admin

---

## 🎯 Método 2: Passo a Passo Manual

### Passo 1: Definir DATABASE_URL

```bash
export DATABASE_URL="postgresql://usuario:senha@host.neon.tech/neondb?sslmode=require"
```

### Passo 2: Criar Tabelas

```bash
npx prisma db push
```

Você verá:
```
✔ Your database is now in sync with your Prisma schema.
```

### Passo 3: Criar Planos de Licença

```bash
npx tsx scripts/seed-license-plans.ts
```

Você verá:
```
🌱 Criando planos de licença...
✅ Plano criado: 30 Dias - R$ 29.9
✅ Plano criado: 12 Meses - R$ 299.9
✅ Plano criado: 24 Meses - R$ 499.9
✅ Plano criado: 36 Meses - R$ 699.9
```

### Passo 4: Criar Usuário Admin

```bash
npx tsx scripts/create-admin.ts
```

Você verá:
```
✅ Usuário administrador criado com sucesso!
📧 Email: admin@financaszen.com
🔑 Senha: admin123
```

---

## 📋 Exemplo Completo

```bash
# Abra o terminal na pasta do projeto
cd /caminho/para/GestaoFinBK_NEON

# Defina a URL do banco (substitua pela sua)
export DATABASE_URL="postgresql://neondb_owner:senha@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require"

# Execute os comandos
npx prisma db push
npx tsx scripts/seed-license-plans.ts
npx tsx scripts/create-admin.ts

# Pronto!
```

---

## 🖥️ Onde Está o Terminal?

### No Mac:
1. Pressione `Cmd + Espaço`
2. Digite "Terminal"
3. Pressione Enter

### No Windows:
1. Pressione `Win + R`
2. Digite "cmd"
3. Pressione Enter

### No VS Code:
1. Pressione `` Ctrl + ` `` (backtick)
2. Ou vá em: View → Terminal

---

## ✅ Como Saber se Funcionou?

Após rodar os scripts, você deve ver:

```
✅ Tabelas criadas
✅ 4 planos de licença criados
✅ Usuário admin criado
```

---

## 🌐 Testar no Site

1. Acesse: `https://seu-projeto.vercel.app/auth/signin`
2. Faça login com:
   - **Email**: `admin@financaszen.com`
   - **Senha**: `admin123`
3. Você deve ver o menu **ADMINISTRAÇÃO**

---

## 🐛 Problemas Comuns

### Erro: "DATABASE_URL not found"

**Solução**: Você esqueceu de definir a variável.

```bash
export DATABASE_URL="sua-url-aqui"
```

### Erro: "Can't reach database server"

**Solução**: Verifique se:
1. A URL está correta
2. Tem `?sslmode=require` no final
3. O banco está ativo no Neon

### Erro: "command not found: npx"

**Solução**: Instale o Node.js:
- Mac: `brew install node`
- Windows: https://nodejs.org

### Erro: "Prisma schema not found"

**Solução**: Você não está na pasta do projeto.

```bash
# Vá para a pasta do projeto
cd /caminho/para/GestaoFinBK_NEON

# Verifique se está na pasta certa
ls prisma/schema.prisma
```

---

## 💡 Dicas

### Dica 1: Salvar DATABASE_URL

Para não precisar digitar toda vez, adicione no `.env.local`:

```env
# .env.local
DATABASE_URL=postgresql://...
```

Mas **CUIDADO**: Não commite este arquivo!

### Dica 2: Verificar se Funcionou

```bash
# Abrir Prisma Studio apontando para produção
DATABASE_URL="sua-url" npx prisma studio
```

Você verá os dados do banco de produção.

### Dica 3: Rodar Novamente

Se precisar rodar novamente (ex: resetar admin):

```bash
export DATABASE_URL="sua-url"
npx tsx scripts/create-admin.ts
```

O script detecta se já existe e atualiza.

---

## 🎯 Resumo Rápido

```bash
# 1. Definir URL
export DATABASE_URL="postgresql://..."

# 2. Rodar script automático
bash scripts/setup-production.sh

# 3. Acessar site e fazer login
# Email: admin@financaszen.com
# Senha: admin123
```

---

## 📞 Precisa de Ajuda?

Se tiver algum erro, me envie:
1. O comando que você executou
2. A mensagem de erro completa
3. Screenshot se possível

Vou te ajudar a resolver! 🚀
