# Correções Aplicadas para Problemas de Login em Produção

## 📋 Problemas Identificados e Soluções

### 🔴 PROBLEMA 1: Cookie `secure: false` em produção
**Impacto:** Cookies não são enviados em HTTPS, causando falha de autenticação
**Solução:** Configurar `secure` baseado no ambiente
**Arquivo:** `src/lib/auth.ts`
**Correção:**
```typescript
secure: process.env.NODE_ENV === 'production' && 
        process.env.NEXTAUTH_URL?.startsWith('https://'),
```

### 🔴 PROBLEMA 2: NEXTAUTH_URL inconsistente
**Impacto:** Erro de callback e cookies não funcionam corretamente
**Solução:** Padronizar para `http://72.60.195.200:3000`
**Arquivos corrigidos:**
- `.env.production`: `NEXTAUTH_URL=http://72.60.195.200:3000`
- `ecosystem.config.js`: Já estava correto

### 🔴 PROBLEMA 3: Status padrão do usuário como "pending"
**Impacto:** Novos usuários não conseguem fazer login
**Solução:** Mudar para "active" por padrão
**Arquivo:** `prisma/schema.prisma`
**Correção:**
```prisma
status: String @default("active")  # Antes era "pending"
```

### 🟠 PROBLEMA 4: Mensagens de erro genéricas
**Impacto:** UX ruim, usuários não entendem o problema
**Solução:** Códigos de erro específicos
**Arquivos corrigidos:**
1. `src/lib/auth.ts`: Retornar códigos específicos (`ACCOUNT_PENDING`, `ACCOUNT_SUSPENDED`)
2. `src/app/auth/signin/page.tsx`: Tratar códigos específicos

### 🟠 PROBLEMA 5: Logs insuficientes em produção
**Impacto:** Dificuldade para debugar problemas
**Solução:** Habilitar debug condicional
**Arquivo:** `src/lib/auth.ts`
**Correção:**
```typescript
debug: process.env.NODE_ENV === 'development' || process.env.DEBUG_AUTH === 'true',
```

## 🚀 Como Aplicar as Correções

### Passo 1: Atualizar schema do banco de dados
```bash
npx prisma db push --force
npx prisma generate
```

### Passo 2: Reiniciar o servidor
```bash
pm2 restart financaskvm
```

### Passo 3: Verificar logs
```bash
pm2 logs financaskvm --lines 50
```

## 🧪 Como Testar

### Teste 1: Endpoint de saúde
```bash
curl http://72.60.195.200:3000/api/health
```
**Esperado:** Resposta `{"status":"ok"}`

### Teste 2: Página de login
Acesse: http://72.60.195.200:3000/auth/signin

### Teste 3: Login com usuário existente
**Credenciais de teste:**
- Email: `chorstconsult@gmail.com`
- Senha: [verificar no banco de dados]

### Teste 4: Verificar cookies
1. Abra o DevTools do navegador (F12)
2. Vá para Application > Cookies
3. Verifique se o cookie `next-auth.session-token` é criado após login

## 🔧 Debug Avançado

### Ativar logs do NextAuth
```bash
export DEBUG_AUTH=true
pm2 restart financaskvm
pm2 logs financaskvm
```

### Verificar configuração atual
```bash
# Verificar NEXTAUTH_URL
grep NEXTAUTH_URL .env.production

# Verificar cookie secure
grep -A5 'cookies:' src/lib/auth.ts | grep secure

# Verificar status padrão do usuário
grep 'status.*@default' prisma/schema.prisma
```

### Testar conexão com banco de dados
```bash
node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function test() {
  try {
    const users = await prisma.user.findMany({ take: 1 });
    console.log('✅ Conexão com banco OK');
    console.log('Usuários encontrados:', users.length);
  } catch (error) {
    console.error('❌ Erro na conexão:', error.message);
  } finally {
    await prisma.\$disconnect();
  }
}

test();
"
```

## 📊 Monitoramento

### Logs importantes para verificar:
1. **Login bem-sucedido:** `[CREDENTIALS] Login successful`
2. **Erros de autenticação:** `[AUTH] Error in credentials provider`
3. **Problemas com JWT:** `[JWT] Error fetching user`
4. **Sessões:** `[SESSION] Session updated for user`

### Métricas de sucesso:
- ✅ Cookie `next-auth.session-token` criado
- ✅ Redirecionamento para `/dashboard` após login
- ✅ Sessão mantida entre refreshs de página
- ✅ Logout funciona corretamente

## 🆘 Solução de Problemas

### Problema: "Email ou senha inválidos"
**Solução:**
1. Verificar se o usuário existe no banco
2. Verificar se a senha está correta (hash bcrypt)
3. Verificar status do usuário (não pode ser "pending" ou "suspended")

### Problema: Cookie não é criado
**Solução:**
1. Verificar configuração `secure` do cookie
2. Verificar `NEXTAUTH_URL` (deve corresponder à URL de acesso)
3. Verificar se o navegador aceita cookies de terceiros

### Problema: Redirecionamento infinito
**Solução:**
1. Verificar callbacks no `auth.ts`
2. Verificar middleware de autenticação
3. Limpar cookies e cache do navegador

## 📞 Suporte

### Comandos úteis:
```bash
# Verificar status do servidor
pm2 status

# Ver logs em tempo real
pm2 logs financaskvm --lines 100

# Reiniciar com variáveis de ambiente
NODE_ENV=production DEBUG_AUTH=true pm2 restart financaskvm

# Backup do banco de dados
pg_dump -U postgres -h 127.0.0.1 -p 5432 postgres > backup_$(date +%Y%m%d).sql
```

### Arquivos importantes:
- `src/lib/auth.ts` - Configuração do NextAuth
- `.env.production` - Variáveis de ambiente de produção
- `ecosystem.config.js` - Configuração do PM2
- `prisma/schema.prisma` - Schema do banco de dados
- `src/app/auth/signin/page.tsx` - Página de login

---

**Última atualização:** $(date)
**Status:** ✅ Correções aplicadas
**Próxima verificação:** Testar login em produção