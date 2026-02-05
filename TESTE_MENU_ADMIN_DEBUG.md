# 🔍 Teste do Menu Admin - Debug Ativo

## 🚀 Deploy Realizado

✅ **Código atualizado** com componentes de debug  
✅ **Deploy executado** no KVM  
✅ **Aplicação funcionando** em: http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io

## 🧪 Como Testar o Menu Admin

### 1. Fazer Login como Admin

**URL de Login:** http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io/auth/signin

**Credenciais disponíveis:**
- **Email:** chorstconsult@gmail.com  
- **Senha:** Chorst@2025

OU

- **Email:** carloshjlg@gmail.com  
- **Senha:** [sua senha atual]

### 2. Verificar Debug da Sessão

Após fazer login, acesse:
**http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io/debug-session**

Esta página mostrará:
- ✅ Status da sessão
- ✅ Dados do usuário logado
- ✅ Role do usuário
- ✅ Se o menu admin deve aparecer

### 3. Verificar Sidebar com Debug

Após login, vá para o dashboard:
**http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io/dashboard**

**Na sidebar, você verá:**
- 📊 **Caixa de debug azul** com informações da sessão
- 🛡️ **Menu "Administração"** (se for admin)

### 4. Verificar Console do Navegador

1. **Abra o console** (F12 → Console)
2. **Procure por logs** como:
   ```
   AdminMenu - Session: {...}
   AdminMenu - User role: admin
   AdminMenu - Usuário logado: {...}
   AdminMenu - Renderizando menu admin
   ```

## 🔍 O Que Verificar

### ✅ Se Estiver Funcionando:
- [ ] Login realizado com sucesso
- [ ] Página `/debug-session` mostra role = "admin"
- [ ] Sidebar mostra caixa de debug azul
- [ ] Menu "Administração" aparece na sidebar
- [ ] Console mostra logs do AdminMenu

### ❌ Se NÃO Estiver Funcionando:
- [ ] Role não é "admin" na página de debug
- [ ] Caixa de debug mostra dados incorretos
- [ ] Console mostra "Não é admin ou não logado"
- [ ] Menu "Administração" não aparece

## 🛠️ Possíveis Problemas e Soluções

### Problema 1: Role não é "admin"
**Solução:** Verificar se o usuário está correto no banco
```bash
ssh root@72.60.195.200 'docker exec e72e90dc1f3d npx tsx -e "
import { PrismaClient } from \"@prisma/client\";
const prisma = new PrismaClient();
prisma.user.findUnique({where: {email: \"chorstconsult@gmail.com\"}}).then(console.log);
"'
```

### Problema 2: Sessão não carrega role
**Solução:** Fazer logout e login novamente, ou atualizar sessão na página de debug

### Problema 3: Componente não renderiza
**Solução:** Verificar logs do console para erros JavaScript

## 📞 Reportar Resultado

Após testar, informe:

1. **Login funcionou?** ✅/❌
2. **Página debug-session mostra role admin?** ✅/❌  
3. **Caixa de debug aparece na sidebar?** ✅/❌
4. **Menu "Administração" aparece?** ✅/❌
5. **Console mostra logs do AdminMenu?** ✅/❌

## 🔧 Comandos de Suporte

### Ver logs da aplicação:
```bash
ssh root@72.60.195.200 'docker logs --tail 50 e72e90dc1f3d'
```

### Verificar usuário no banco:
```bash
ssh root@72.60.195.200 'docker exec skg0ocw4oko04gk888cws4g0 psql -U postgres -c "SELECT email, role, status FROM users WHERE email = '\''chorstconsult@gmail.com'\'';"'
```

---

**🎯 OBJETIVO:** Identificar exatamente onde está o problema do menu admin não aparecer e corrigi-lo!