# 🔍 Como Testar o Menu Admin em Produção

## ✅ Status Atual

**Usuários Admin Configurados:**
- ✅ carloshjlg@gmail.com (Carlos) - Status: active
- ✅ chorstconsult@gmail.com (Chorst Admin) - Status: active  
- ✅ admin@financaskvm.com (Administrador KVM) - Status: active

**URL da Aplicação:** http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io

## 📋 Passo a Passo para Testar

### 1. Fazer Login como Admin

1. **Acesse a página de login:**
   ```
   http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io/auth/signin
   ```

2. **Use uma das credenciais admin:**
   - Email: `carloshjlg@gmail.com`
   - Senha: [sua senha atual]

   OU

   - Email: `chorstconsult@gmail.com`  
   - Senha: `Chorst@2025`

### 2. Verificar o Menu Admin

1. **Após o login, acesse o dashboard:**
   ```
   http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io/dashboard
   ```

2. **Procure na sidebar pela seção "Administração"** com ícone de escudo 🛡️

3. **O menu admin deve conter:**
   - 👥 Gerenciar Usuários
   - 🔑 Gerenciar Licenças  
   - 💳 Gestão de Planos
   - ⚙️ Diagnóstico OAuth

### 3. Testar Funcionalidades Admin

1. **Teste a página de usuários:**
   ```
   http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io/admin/users
   ```

2. **Teste a página de licenças:**
   ```
   http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io/admin/licenses
   ```

## 🔧 Arquivo de Teste HTML

Criado arquivo `test-admin-login-simple.html` para facilitar o teste:

1. Abra o arquivo no navegador
2. Digite a senha do admin
3. Clique em "Fazer Login"
4. Será redirecionado para o dashboard

## ❓ Se o Menu Não Aparecer

### Possíveis Causas:

1. **Não está logado como admin**
   - Verifique se fez login com email correto
   - Confirme se a senha está correta

2. **Sessão não está ativa**
   - Faça logout e login novamente
   - Limpe cookies do navegador

3. **Problema na sessão NextAuth**
   - Verifique se a API `/api/auth/session` retorna o role admin

### Como Verificar a Sessão:

1. **Abra o console do navegador (F12)**

2. **Execute este comando:**
   ```javascript
   fetch('/api/auth/session')
     .then(r => r.json())
     .then(data => console.log('Sessão:', data));
   ```

3. **Deve retornar algo como:**
   ```json
   {
     "user": {
       "email": "carloshjlg@gmail.com",
       "name": "Carlos",
       "role": "admin"
     }
   }
   ```

## 🛠️ Comandos de Diagnóstico

### Verificar usuários admin no servidor:
```bash
ssh root@72.60.195.200 'docker exec skg0ocw4oko04gk888cws4g0 psql -U postgres -c "SELECT email, name, role, status FROM users WHERE role = '\''admin'\'';"'
```

### Verificar logs da aplicação:
```bash
ssh root@72.60.195.200 'docker logs --tail 50 e702f83aea97'
```

### Reiniciar aplicação se necessário:
```bash
ssh root@72.60.195.200 'docker restart e702f83aea97'
```

## ✅ Confirmação

Após seguir estes passos, o menu "Administração" deve aparecer na sidebar para usuários admin logados.

Se ainda não aparecer, verifique:
1. Se está realmente logado (verificar sessão)
2. Se o role está sendo retornado corretamente
3. Se não há erros no console do navegador

---

**O menu admin está configurado e deve funcionar após login com credenciais admin! 🎉**