# 🔧 Troubleshooting - Problemas de Login

## 🚨 Problema: Login aceito na primeira vez, mas depois não funciona mais

### ✅ Credenciais Confirmadas:
- **Email:** `chorstconsult@gmail.com`
- **Senha:** `Admin@123`
- **Status:** ✅ Usuário ativo e senha válida

### 🔍 Possíveis Causas e Soluções:

#### 1. **Cache do Browser**
```bash
# Limpe o cache do browser:
- Ctrl+Shift+Delete (Chrome/Edge)
- Cmd+Shift+Delete (Safari)
- Ou use modo incógnito/privado
```

#### 2. **Cookies e LocalStorage**
```bash
# No DevTools do browser (F12):
- Application > Storage > Clear storage
- Ou Application > Cookies > Delete all
```

#### 3. **Sessão JWT Corrompida**
```bash
# Execute para limpar sessões:
npm run dev
# Depois acesse: http://localhost:3003/api/auth/signout
```

#### 4. **Porta Incorreta**
```bash
# Certifique-se de acessar:
http://localhost:3003/auth/signin
# NÃO: http://localhost:3000
```

#### 5. **Reiniciar Servidor**
```bash
# Pare o servidor (Ctrl+C) e reinicie:
npm run dev
```

### 🛠️ Soluções Avançadas:

#### Resetar Senha Novamente:
```bash
npx tsx scripts/debug-login.ts
```

#### Verificar Status do Usuário:
```bash
npx tsx scripts/check-admin-status.ts
```

#### Limpar Dados do Browser Completamente:
1. Feche todos os navegadores
2. Abra em modo incógnito
3. Acesse: `http://localhost:3003/auth/signin`
4. Tente fazer login

### 🔄 Processo de Login Correto:

1. **Acesse:** `http://localhost:3003/auth/signin`
2. **Digite:** `chorstconsult@gmail.com`
3. **Digite:** `Admin@123`
4. **Clique:** "Entrar"
5. **Deve redirecionar para:** `/dashboard` ou `/home`

### ⚠️ Sinais de Problema:

- ❌ Volta para tela de login sem mensagem de erro
- ❌ Mensagem "Credenciais inválidas"
- ❌ Página fica carregando infinitamente
- ❌ Erro 500 ou erro de servidor

### 📞 Se Nada Funcionar:

1. **Verifique os logs do servidor** no terminal onde roda `npm run dev`
2. **Abra DevTools (F12)** e veja erros no Console
3. **Teste com outro browser** (Chrome, Firefox, Safari)
4. **Reinicie o computador** (última opção)

### 🎯 Teste Rápido:

Execute este comando para verificar se tudo está OK:
```bash
npx tsx scripts/debug-login.ts
```

Se mostrar "✅ SIM" para senha válida, o problema é no frontend/browser.

---

## 📋 Checklist de Verificação:

- [ ] Servidor rodando na porta 3003
- [ ] URL correta: `http://localhost:3003`
- [ ] Cache do browser limpo
- [ ] Cookies removidos
- [ ] Modo incógnito testado
- [ ] Credenciais corretas digitadas
- [ ] Sem erros no console do DevTools
- [ ] Sem erros no terminal do servidor

---

**💡 Dica:** Na maioria dos casos, limpar o cache do browser resolve o problema!