# 🚀 INSTRUÇÕES FINAIS PARA TESTE EM PRODUÇÃO

## ✅ CORREÇÕES APLICADAS

### 1. **Cookie `secure` configurado para HTTP** ✅
- **Problema:** Cookie não era enviado em HTTP
- **Solução:** `secure: false` forçado para KVM (HTTP)
- **Arquivo:** `src/lib/auth.ts`

### 2. **Removida chamada desnecessária a `/api/user/check-access`** ✅
- **Problema:** Endpoint retornava 401 (não usava sessão NextAuth)
- **Solução:** Removida chamada pós-login, redirecionamento direto para `/dashboard`
- **Arquivo:** `src/app/auth/signin/page.tsx`

### 3. **Endpoint `/api/user/check-access` atualizado** ✅
- **Problema:** Usava Bearer token em vez de sessão NextAuth
- **Solução:** Agora usa `getServerSession()` do NextAuth
- **Arquivo:** `src/app/api/user/check-access/route.ts`

### 4. **Status padrão do usuário como "active"** ✅
- **Problema:** Usuários novos não conseguiam fazer login
- **Solução:** `@default("active")` no schema
- **Arquivo:** `prisma/schema.prisma`

### 5. **NEXTAUTH_URL padronizado** ✅
- **Problema:** URLs inconsistentes causavam erro de callback
- **Solução:** `http://72.60.195.200:3000` em todos os lugares
- **Arquivos:** `.env.production`, `ecosystem.config.js`

## 🎯 COMO TESTAR EM PRODUÇÃO (KVM)

### Passo 1: Aplicar migrações no KVM
```bash
# No servidor KVM (72.60.195.200)
cd /root/financaskvm

# Aplicar migrações do banco
npx prisma db push --force
npx prisma generate
```

### Passo 2: Reiniciar servidor PM2
```bash
# Parar servidor atual
pm2 stop financaskvm

# Iniciar com configurações atualizadas
pm2 start ecosystem.config.js

# Ou se já estiver rodando
pm2 restart financaskvm
```

### Passo 3: Verificar logs
```bash
# Ver logs em tempo real
pm2 logs financaskvm --lines 100

# Ver logs específicos do NextAuth
pm2 logs financaskvm | grep -i "nextauth\|auth\|session\|cookie"
```

### Passo 4: Testar manualmente
1. **Acesse:** `http://72.60.195.200:3000/auth/signin`
2. **Use credenciais:**
   - Email: `admin@financas.com`
   - Senha: [senha atual do banco]
3. **Verifique:**
   - ✅ Login é bem-sucedido
   - ✅ Redireciona para `/dashboard`
   - ✅ Cookie `next-auth.session-token` é criado
   - ✅ Sessão persiste entre refreshs

## 🔧 DIAGNÓSTICO DE PROBLEMAS

### Se ainda houver erro "Usuário não autenticado":

#### 1. Verificar cookies no navegador:
- Abra DevTools (F12)
- Vá para Application > Cookies
- Verifique se `next-auth.session-token` existe após login
- Verifique se o cookie tem `Secure=false` (deve ser false para HTTP)

#### 2. Testar endpoints manualmente:
```bash
# No KVM ou localmente com curl
curl -v http://72.60.195.200:3000/api/auth/session
curl -v http://72.60.195.200:3000/api/auth/providers
curl -v http://72.60.195.200:3000/api/debug-auth?token=debug-financas-zen-2025
```

#### 3. Ativar debug do NextAuth:
```bash
# Adicionar ao ecosystem.config.js ou .env.production
DEBUG_AUTH=true

# Reiniciar servidor
pm2 restart financaskvm

# Ver logs detalhados
pm2 logs financaskvm
```

#### 4. Verificar configuração:
```bash
# Verificar NEXTAUTH_URL
echo "NEXTAUTH_URL: $(grep NEXTAUTH_URL .env.production)"

# Verificar cookie secure
grep -A3 "cookies:" src/lib/auth.ts | grep secure

# Verificar se o servidor está rodando
netstat -tulpn | grep :3000
```

## 📊 TESTES AUTOMATIZADOS

### Script para testar no KVM:
```bash
# Criar script de teste
cat > test-producao.sh << 'EOF'
#!/bin/bash
echo "🧪 Testando produção KVM..."

# Testar saúde
echo "1. Testando saúde..."
curl -s http://72.60.195.200:3000/api/health

# Testar sessão
echo -e "\n2. Testando sessão..."
curl -s http://72.60.195.200:3000/api/auth/session

# Testar providers
echo -e "\n3. Testando providers..."
curl -s http://72.60.195.200:3000/api/auth/providers

# Testar debug
echo -e "\n4. Testando debug..."
curl -s "http://72.60.195.200:3000/api/debug-auth?token=debug-financas-zen-2025"

echo -e "\n✅ Testes concluídos"
EOF

chmod +x test-producao.sh
./test-producao.sh
```

## 🆘 SOLUÇÃO DE PROBLEMAS ESPECÍFICOS

### Problema: `CLIENT_FETCH_ERROR`
**Causa:** NextAuth não consegue fazer fetch para estabelecer sessão
**Solução:**
1. Verificar `NEXTAUTH_URL` (deve ser acessível)
2. Verificar CORS/headers
3. Verificar se o servidor está respondendo

### Problema: `401 (Unauthorized)` no check-access
**Causa:** Endpoint não reconhece a sessão
**Solução:** Já corrigido - endpoint agora usa `getServerSession()`

### Problema: Redirecionamento infinito
**Causa:** `ProtectedRoute` detecta `unauthenticated`
**Solução:**
1. Verificar se cookie é criado
2. Verificar se `secure` está correto
3. Limpar cookies do navegador

### Problema: Servidor não responde
**Causa:** PM2 não está rodando ou porta bloqueada
**Solução:**
```bash
# Verificar status
pm2 status

# Verificar porta
netstat -tulpn | grep :3000

# Reiniciar completamente
pm2 delete financaskvm
pm2 start ecosystem.config.js
```

## 📞 COMANDOS RÁPIDOS PARA KVM

```bash
# Acessar KVM
ssh root@72.60.195.200

# Navegar para aplicação
cd /root/financaskvm

# Aplicar correções
git pull origin main  # se usar git
npx prisma db push --force
npx prisma generate

# Gerenciar servidor
pm2 restart financaskvm
pm2 logs financaskvm --lines 50
pm2 status

# Testar
curl http://72.60.195.200:3000/api/health
```

## 🎯 RESULTADO ESPERADO

Após aplicar as correções e reiniciar o servidor:

1. **Página de login:** `http://72.60.195.200:3000/auth/signin` carrega normalmente
2. **Login:** Credenciais válidas funcionam
3. **Redirecionamento:** Para `/dashboard` após login
4. **Sessão:** Mantida entre refreshs da página
5. **Logout:** Funciona corretamente

## 📋 CHECKLIST FINAL

- [ ] `NEXTAUTH_URL=http://72.60.195.200:3000` em `.env.production`
- [ ] `secure: false` em `src/lib/auth.ts`
- [ ] Status padrão do usuário é `"active"`
- [ ] Migrações do banco aplicadas (`npx prisma db push --force`)
- [ ] Servidor PM2 reiniciado
- [ ] Cookies são criados no navegador
- [ ] Login redireciona para `/dashboard`
- [ ] Sessão persiste entre refreshs

---

**Última atualização:** 11/02/2026  
**Status das correções:** ✅ Todas aplicadas  
**Próxima ação:** Testar em produção KVM