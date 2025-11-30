# 🧪 Teste de Primeiro Login

## ✅ Configuração Atual

### Banco de Dados
- ✅ Usuário: `admin@example.com`
- ✅ Senha: `admin123`
- ✅ `googleDriveConnected`: `false`

### Fluxo Implementado

1. **Usuário faz login** com email/senha
2. **Sistema verifica** se é primeiro login (via `/api/user/first-login`)
3. **Se `googleDriveConnected = false`**: Mostra modal de boas-vindas
4. **Modal oferece 2 opções**:
   - "Conectar Google Drive" → Redireciona para `/settings`
   - "Agora não" → Vai para `/home`
5. **Ambas as opções** marcam `googleDriveConnected = true`

## 🧪 Como Testar

### Passo 1: Resetar Usuário
```bash
npm run reset-admin
```

### Passo 2: Verificar Estado
```bash
npx tsx scripts/check-user.ts
```

Deve mostrar:
```
Google Drive Conectado: false
✅ Modal de boas-vindas DEVE aparecer
```

### Passo 3: Iniciar Servidor
```bash
npm run dev
```

### Passo 4: Fazer Login
1. Acesse: http://localhost:3003/auth/signin
2. Email: `admin@example.com`
3. Senha: `admin123`
4. Clique em "Entrar"

### Passo 5: Verificar Console
Abra DevTools (F12) e veja os logs:
```
🔍 Verificando primeiro login: true
✅ Mostrando modal de boas-vindas
```

### Passo 6: Modal Deve Aparecer
- Título: "Bem-vindo ao Finanças em Mãos! 🎉"
- 2 botões:
  - "Conectar Google Drive" (azul)
  - "Agora não" (outline)

## 🐛 Se Não Funcionar

### Verificar Logs do Servidor
No terminal onde o servidor está rodando, procure por:
```
🔍 First Login Check: {
  userId: '...',
  googleDriveConnected: false,
  isFirstLogin: true
}
```

### Verificar Logs do Navegador
No console (F12), procure por:
```
🔍 Verificando primeiro login: true
✅ Mostrando modal de boas-vindas
```

### Se `isFirstLogin` for `false`
Execute:
```bash
npm run reset-admin
```

E tente novamente.

## 📝 Arquivos Envolvidos

1. `src/app/auth/signin/page.tsx` - Página de login
2. `src/app/api/user/first-login/route.ts` - API que verifica primeiro login
3. `src/components/auth/welcome-modal.tsx` - Modal de boas-vindas
4. `scripts/reset-admin.ts` - Script para resetar admin
5. `scripts/check-user.ts` - Script para verificar estado do usuário

## ✅ Resultado Esperado

Após fazer login pela primeira vez, o modal deve aparecer automaticamente oferecendo a opção de conectar o Google Drive para backup.
