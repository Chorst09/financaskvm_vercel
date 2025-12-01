# Como Testar o Login com Google

## ✅ Correções Implementadas

O sistema agora redireciona corretamente para o modal de boas-vindas após o primeiro login com Google.

## 🔧 Como Funciona

### Fluxo Completo

1. **Usuário clica em "Continuar com Google"** na página `/auth/signin`
2. **Google autentica** e retorna para `/api/auth/callback/google`
3. **NextAuth processa** e redireciona para `/home`
4. **Middleware intercepta** a requisição para `/home`
5. **Verifica no token JWT**:
   - `isGoogleLogin` = true? (veio do Google)
   - `googleDriveConnected` = false? (primeiro login)
6. **Se ambos true**: Redireciona para `/auth/callback`
7. **Página de callback**: Mostra modal de boas-vindas
8. **Usuário escolhe**:
   - "Conectar Google Drive" → vai para `/settings`
   - "Agora não" → vai para `/home`
9. **Sistema marca** `googleDriveConnected = true` no banco
10. **Próximos logins**: Vai direto para `/home`

## 🧪 Como Testar

### Teste 1: Primeiro Login (Novo Usuário)

1. Acesse: http://localhost:3003/auth/signin
2. Clique em "Continuar com Google"
3. Faça login com uma conta Google que nunca usou no sistema
4. **Resultado esperado**: Modal de boas-vindas aparece
5. Escolha uma das opções e verifique o redirecionamento

### Teste 2: Segundo Login (Usuário Existente)

1. Faça logout
2. Acesse: http://localhost:3003/auth/signin
3. Clique em "Continuar com Google"
4. Faça login com a mesma conta
5. **Resultado esperado**: Vai direto para `/home` (sem modal)

### Teste 3: Resetar Status de Primeiro Login

Se você quer testar o modal novamente com um usuário existente:

```bash
npm run reset-first-login seu@email.com
```

Depois faça login novamente e o modal deve aparecer.

## 🐛 Troubleshooting

### Modal não aparece no primeiro login

**Verifique:**

1. Console do navegador (F12) - procure por erros
2. Logs do servidor - procure por `[Middleware]` e `🔄 Redirecionando`
3. Banco de dados - verifique se `googleDriveConnected` está `false`

**Comando para verificar no banco:**

```bash
npm run db:studio
```

Abra a tabela `User` e procure seu usuário.

### Erro "redirect_uri_mismatch"

Verifique no Google Cloud Console se a URL está correta:
- http://localhost:3003/api/auth/callback/google

### Modal aparece sempre (mesmo após escolher)

Verifique se a API `/api/user/mark-google-connected` está funcionando:

```bash
# No console do navegador (F12):
fetch('/api/user/mark-google-connected', { method: 'POST' })
  .then(r => r.json())
  .then(console.log)
```

Deve retornar: `{ success: true }`

### Servidor não inicia

Se a porta 3003 estiver em uso:

```bash
# Encontrar o processo
lsof -ti:3003

# Matar o processo
kill -9 $(lsof -ti:3003)

# Reiniciar
npm run dev
```

## 📊 Verificar Logs

### Logs do Middleware

No terminal do servidor, você deve ver:

```
[Middleware] GET /home
🔄 Redirecionando para callback - primeiro login com Google
```

### Logs do NextAuth

```
🔐 Sign in event: {
  userId: 'xxx',
  provider: 'google',
  isNewUser: false
}
```

### Logs da API

```
🔍 First Login Check: {
  userId: 'xxx',
  googleDriveConnected: false,
  isFirstLogin: true
}
```

## ✨ Recursos Adicionais

### Script de Reset

O script `reset-first-login.ts` permite resetar o status:

```typescript
// Uso:
npm run reset-first-login email@exemplo.com

// Saída:
✅ Status de primeiro login resetado para: email@exemplo.com
   googleDriveConnected: false
```

### Verificar Token JWT

Para debug, você pode verificar o token JWT no console do navegador:

```javascript
// Abra o console (F12) e execute:
fetch('/api/auth/session')
  .then(r => r.json())
  .then(session => {
    console.log('Session:', session);
    console.log('Google Drive Connected:', session.user.googleDriveConnected);
    console.log('Is Google Login:', session.user.isGoogleLogin);
  });
```

## 📝 Checklist de Teste

- [ ] Primeiro login com Google mostra modal
- [ ] Botão "Conectar Google Drive" redireciona para /settings
- [ ] Botão "Agora não" redireciona para /home
- [ ] Segundo login vai direto para /home
- [ ] Script de reset funciona
- [ ] Login com credenciais continua funcionando
- [ ] Modal aparece também para login com credenciais (primeiro acesso)

## 🎯 Próximos Passos

Após confirmar que tudo funciona:

1. Testar em produção
2. Configurar URLs de callback para domínio de produção
3. Adicionar analytics para rastrear conversão
4. Considerar adicionar onboarding adicional
