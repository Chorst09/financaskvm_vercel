# Otimização do Token JWT - Redução de Tamanho

## Problema Identificado

O sistema estava gerando tokens JWT extremamente grandes (139KB), causando:
- Divisão do cookie de sessão em 48 chunks de 4KB
- Logs excessivos no console
- Possíveis problemas de performance
- Limite de cookies no navegador

## Causa Raiz

1. **Dados OAuth desnecessários**: O NextAuth estava armazenando `access_token`, `refresh_token` e outros dados do Google OAuth no JWT
2. **Logs de debug excessivos**: Logs detalhados em produção
3. **Token backend duplicado**: Geração de token adicional armazenado no JWT

## Soluções Implementadas

### 1. Limpeza do Token JWT

Modificado o callback `jwt` para retornar apenas os campos essenciais:

```typescript
const cleanToken: any = {
  id: token.id,
  email: token.email,
  name: token.name,
  picture: token.picture,
  role: token.role,
  status: token.status,
  licenseStatus: token.licenseStatus,
  googleDriveConnected: token.googleDriveConnected,
  isGoogleLogin: token.isGoogleLogin,
  sub: token.sub,
  iat: token.iat,
  exp: token.exp,
  jti: token.jti,
};
```

**Campos removidos:**
- `access_token` (OAuth)
- `refresh_token` (OAuth)
- `expires_at` (OAuth)
- `token_type` (OAuth)
- `scope` (OAuth)
- Outros metadados desnecessários

### 2. Remoção de Logs Excessivos

- Removidos logs de debug do callback `authorize`
- Removidos logs de debug do callback `jwt`
- Removidos logs de eventos de sign in
- Desabilitado `debug: true` do NextAuth

### 3. Redução do Tempo de Sessão

- Sessão reduzida de 30 dias para 7 dias
- Token backend reduzido de 30 dias para 7 dias

### 4. Geração Dinâmica do Backend Token

O token do backend agora é gerado dinamicamente no callback `session`, não armazenado no JWT:

```typescript
async session({ session, token }) {
  if (session.user) {
    // ... outros campos
    // Gerar backend token dinamicamente, não armazenar no JWT
    (session.user as any).token = generateBackendToken(
      token.id as string, 
      token.email as string
    );
  }
  return session;
}
```

## Resultado Esperado

- **Token JWT**: Redução de ~139KB para ~1-2KB
- **Cookies**: De 48 chunks para 1 chunk
- **Performance**: Melhoria significativa no tempo de autenticação
- **Logs**: Console limpo, sem poluição visual

## Como Testar

1. Limpar cookies existentes:
   ```bash
   # Abrir no navegador
   open http://localhost:3000/clear-cookies.html
   ```

2. Fazer login novamente

3. Verificar no console do navegador:
   - Não deve haver logs de "CHUNKING_SESSION_COOKIE"
   - Não deve haver logs de "TOKEN SIZE"
   - Não deve haver logs excessivos de autenticação

4. Verificar no DevTools > Application > Cookies:
   - Deve haver apenas 1 cookie `next-auth.session-token`
   - Tamanho deve ser < 4KB

## Compatibilidade

✅ Mantém todas as funcionalidades existentes
✅ Login com credenciais
✅ Login com Google OAuth
✅ Verificação de status do usuário
✅ Controle de licenças
✅ Isolamento de dados por usuário

## Notas Importantes

- Os tokens OAuth do Google não são mais armazenados no JWT
- Se precisar acessar tokens OAuth, busque diretamente do banco via `Account` model
- A sessão agora expira em 7 dias (antes eram 30)
- Usuários precisarão fazer login novamente após esta atualização

## Próximos Passos

Se ainda houver problemas de tamanho do token:

1. Considerar usar `strategy: 'database'` ao invés de JWT
2. Implementar cache Redis para sessões
3. Mover mais dados para o banco e buscar sob demanda
