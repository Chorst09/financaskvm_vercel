# Correção do Fluxo de Login com Google

## Data: 14/01/2026

## Problemas Corrigidos

### 1. ❌ Após login, não voltava para a página de alertas
**Solução**: Atualizado o callback do NextAuth para respeitar o parâmetro `callbackUrl`

### 2. ❌ Não mostrava status de conexão com Google
**Solução**: Adicionado indicador visual mostrando se está conectado e qual email

### 3. ❌ Botão "Configurar Google" abria em nova aba
**Solução**: Alterado para redirecionar na mesma aba com `callbackUrl=/alerts`

## Implementações

### 1. API de Status do Google

Criada nova API: `/api/auth/google-status`

```typescript
export async function GET() {
  const session = await getServerSession(authOptions);
  
  const account = await prisma.account.findFirst({
    where: {
      userId: session.user.id,
      provider: 'google'
    }
  });

  return NextResponse.json({ 
    connected: !!account?.access_token,
    email: account?.user.email
  });
}
```

### 2. Indicador Visual de Conexão

**Quando NÃO conectado**:
```
┌─────────────────────────────────────────┐
│ [Sincronizar] (desabilitado)           │
│ [⚙️ Conectar com Google]               │
│ 🟠 Não conectado ao Google              │
└─────────────────────────────────────────┘
```

**Quando conectado**:
```
┌─────────────────────────────────────────┐
│ [Sincronizar com Google Calendar]       │
│ 🟢 Conectado: seu@email.com             │
└─────────────────────────────────────────┘
```

### 3. Fluxo de Redirecionamento

**Antes**:
```
/alerts → Clica "Configurar" → /settings (nova aba)
→ Faz login → /dashboard
→ Usuário perdido, não sabe voltar
```

**Depois**:
```
/alerts → Clica "Conectar com Google" 
→ /api/auth/signin?callbackUrl=/alerts
→ Faz login com Google
→ /alerts (volta automaticamente)
→ 🟢 Mostra "Conectado: email"
```

### 4. Callback do NextAuth Atualizado

```typescript
async redirect({ url, baseUrl }) {
  // Priorizar callbackUrl se existir
  if (url.includes('callbackUrl=')) {
    const urlObj = new URL(url);
    const callbackUrl = urlObj.searchParams.get('callbackUrl');
    if (callbackUrl) {
      if (callbackUrl.startsWith('/')) {
        return `${baseUrl}${callbackUrl}`;
      }
      if (callbackUrl.startsWith(baseUrl)) {
        return callbackUrl;
      }
    }
  }
  
  // Fallback para dashboard
  return `${baseUrl}/dashboard`;
}
```

### 5. Estado de Conexão no Componente

```typescript
const [googleConnected, setGoogleConnected] = React.useState<boolean | null>(null);
const [googleEmail, setGoogleEmail] = React.useState<string | null>(null);

const checkGoogleConnection = async () => {
  const response = await fetch('/api/auth/google-status');
  const data = await response.json();
  setGoogleConnected(data.connected);
  setGoogleEmail(data.email);
};

React.useEffect(() => {
  checkGoogleConnection();
}, []);
```

## Interface Atualizada

### Botão de Sincronização

- **Desabilitado** quando não está conectado ao Google
- **Habilitado** quando está conectado
- Mostra status visual abaixo do botão

### Botão de Conexão

- Aparece apenas quando **NÃO** está conectado
- Texto: "⚙️ Conectar com Google"
- Redireciona para login com `callbackUrl=/alerts`

### Indicadores de Status

**Conectado**:
```html
<span className="inline-flex items-center gap-1">
  <span className="h-2 w-2 rounded-full bg-green-500"></span>
  Conectado: email@exemplo.com
</span>
```

**Não Conectado**:
```html
<span className="inline-flex items-center gap-1">
  <span className="h-2 w-2 rounded-full bg-orange-500"></span>
  Não conectado ao Google
</span>
```

## Fluxo Completo do Usuário

### Primeira Vez (Não Conectado)

1. Usuário acessa `/alerts`
2. Vê: "🟠 Não conectado ao Google"
3. Botão "Sincronizar" está desabilitado
4. Clica em "⚙️ Conectar com Google"
5. É redirecionado para login do Google
6. Autoriza o aplicativo
7. **Volta automaticamente para `/alerts`**
8. Vê: "🟢 Conectado: seu@email.com"
9. Botão "Sincronizar" agora está habilitado
10. Clica em "Sincronizar"
11. ✅ Eventos são criados no Google Calendar

### Próximas Vezes (Já Conectado)

1. Usuário acessa `/alerts`
2. Vê: "🟢 Conectado: seu@email.com"
3. Botão "Sincronizar" está habilitado
4. Clica em "Sincronizar"
5. ✅ Eventos são criados no Google Calendar

## Verificação de Funcionamento

### Teste 1: Verificar Status
```bash
curl https://financas-neon.vercel.app/api/auth/google-status \
  -H "Cookie: next-auth.session-token=..."
```

**Resposta esperada (não conectado)**:
```json
{
  "connected": false,
  "email": null
}
```

**Resposta esperada (conectado)**:
```json
{
  "connected": true,
  "email": "usuario@gmail.com"
}
```

### Teste 2: Fluxo de Login
1. Abrir: https://financas-neon.vercel.app/alerts
2. Verificar indicador: "🟠 Não conectado"
3. Clicar: "⚙️ Conectar com Google"
4. Fazer login com Google
5. Verificar redirecionamento para `/alerts`
6. Verificar indicador: "🟢 Conectado: email"

### Teste 3: Sincronização
1. Com Google conectado
2. Clicar: "Sincronizar com Google Calendar"
3. Verificar toast de sucesso
4. Abrir Google Calendar
5. Verificar eventos criados

## Arquivos Modificados

1. `src/components/alerts/due-date-alerts.tsx`
   - Adicionado estado `googleConnected` e `googleEmail`
   - Adicionado função `checkGoogleConnection()`
   - Atualizado botões e indicadores visuais

2. `src/app/api/auth/google-status/route.ts` (NOVO)
   - API para verificar status de conexão Google

3. `src/lib/auth.ts`
   - Atualizado callback `redirect` para respeitar `callbackUrl`

## Deploy

✅ Deploy realizado com sucesso
✅ URL: https://financas-neon.vercel.app/alerts
✅ Indicador de status funcionando
✅ Redirecionamento após login funcionando

## Observações Importantes

1. **Sessão do NextAuth**: O status de conexão é verificado via API que consulta o banco de dados

2. **Refresh Automático**: Após login, a página verifica automaticamente o status da conexão

3. **Persistência**: A conexão Google fica salva no banco de dados (tabela `Account`)

4. **Tokens**: O `access_token` e `refresh_token` são salvos automaticamente pelo NextAuth

5. **Escopos**: O Google OAuth já está configurado com os escopos necessários:
   - `openid email profile`
   - `https://www.googleapis.com/auth/drive.appdata`
   - `https://www.googleapis.com/auth/calendar.events`

## Próximos Passos

1. ✅ Mostrar status de conexão
2. ✅ Redirecionar após login
3. ✅ Desabilitar botão quando não conectado
4. ⏳ Adicionar botão para desconectar
5. ⏳ Mostrar data de última sincronização
6. ⏳ Adicionar opção de sincronização automática
