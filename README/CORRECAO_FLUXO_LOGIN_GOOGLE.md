# Correção: Fluxo de Login com Google

## Problema Identificado

O sistema não estava redirecionando para a segunda página de login (modal de boas-vindas) após o primeiro login com Google OAuth. O fluxo só funcionava para login com credenciais (email/senha).

## Causa

O callback do NextAuth não estava verificando se era o primeiro login do usuário quando ele usava Google OAuth, apenas quando usava credenciais.

## Solução Implementada

### 1. Página de Callback (`/auth/callback`)

Criada uma nova página intermediária que:
- Verifica se o usuário está autenticado
- Checa se é o primeiro login via API
- Mostra o modal de boas-vindas se necessário
- Redireciona para /home se não for primeiro login

**Arquivo**: `src/app/auth/callback/page.tsx`

### 2. Atualização do NextAuth

Modificado `src/lib/auth.ts` para:
- Adicionar callback `signIn` que redireciona logins com Google para `/auth/callback`
- Verificar status do usuário (pending/suspended) antes de permitir login
- Remover lógica de `isFirstLogin` do JWT (movida para a página de callback)

### 3. Botão de Login com Google

Adicionado na página de signin (`src/app/auth/signin/page.tsx`):
- Botão "Continuar com Google" com ícone do Google
- Separador visual entre login com credenciais e Google
- Configurado para redirecionar para `/auth/callback` após login

### 4. Variáveis de Ambiente

Atualizado `.env.local.example` com:
- `GOOGLE_CLIENT_ID`: ID do cliente OAuth
- `GOOGLE_CLIENT_SECRET`: Secret do cliente OAuth
- Instruções sobre como obter as credenciais

### 5. Documentação

Criado `README/GOOGLE_OAUTH_SETUP.md` com:
- Guia completo de configuração do Google Cloud Console
- Passo a passo para criar credenciais OAuth
- Instruções de teste e troubleshooting
- Configurações para produção

## Fluxo Completo

### Login com Credenciais (Email/Senha)

1. Usuário preenche email e senha na página `/auth/signin`
2. Sistema autentica via NextAuth
3. Verifica se é primeiro login via API
4. Se sim: mostra modal de boas-vindas com opção de conectar Google Drive
5. Se não: redireciona para /home

### Modal de Boas-vindas (Segunda Tela)

Aparece após o primeiro login e oferece duas opções:
- **Conectar Google Drive**: Redireciona para /settings onde o usuário pode autorizar o Google Drive
- **Agora não**: Pula a conexão e vai para /home

**Importante**: O botão "Continuar com Google" NÃO aparece na página de login inicial. A conexão com Google Drive é feita apenas no modal de boas-vindas, após o primeiro login com credenciais.

## Arquivos Modificados

- `src/lib/auth.ts` - Callbacks do NextAuth
- `src/app/auth/signin/page.tsx` - Removido botão do Google (aparece apenas no modal)
- `src/components/auth/welcome-modal.tsx` - Modal com opção de conectar Google Drive
- `.env.local.example` - Variáveis de ambiente

## Arquivos Criados

- `src/app/auth/callback/page.tsx` - Página de callback
- `README/GOOGLE_OAUTH_SETUP.md` - Documentação
- `README/CORRECAO_FLUXO_LOGIN_GOOGLE.md` - Este arquivo

## Como Testar

1. Configure as credenciais do Google OAuth (veja GOOGLE_OAUTH_SETUP.md)
2. Reinicie o servidor: `npm run dev`
3. Acesse http://localhost:3000/auth/signin
4. Clique em "Continuar com Google"
5. Faça login com sua conta Google
6. Verifique se o modal de boas-vindas aparece
7. Teste ambas as opções (Conectar/Pular)

## Correção Final - Middleware

A solução anterior não funcionou porque o callback `signIn` do NextAuth não suporta redirect customizado. A solução correta foi:

### Implementação com Middleware

1. **Middleware intercepta /home**: Quando usuário tenta acessar /home após login com Google
2. **Verifica token JWT**: Checa se `isGoogleLogin` é true e `googleDriveConnected` é false
3. **Redireciona para /auth/callback**: Se for primeiro login, mostra o modal
4. **Atualiza sessão**: Após escolher no modal, atualiza o banco e a sessão

### Arquivos Atualizados

- `src/middleware.ts` - Intercepta /home e redireciona se necessário
- `src/lib/auth.ts` - Adiciona flags `isGoogleLogin` e `googleDriveConnected` no token
- `src/app/auth/callback/page.tsx` - Atualiza sessão após escolha
- `scripts/reset-first-login.ts` - Script para resetar status de teste

### Como Testar

1. Resetar status de primeiro login:
```bash
npm run reset-first-login seu@email.com
```

2. Fazer logout e login novamente com Google

3. Verificar se o modal aparece

## Próximos Passos

- [ ] Testar em produção com domínio real
- [ ] Adicionar analytics para rastrear conversão do modal
- [ ] Considerar adicionar mais providers (Facebook, GitHub, etc.)
- [ ] Implementar refresh token para sessões longas
