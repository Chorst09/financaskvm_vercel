# Correção da Sincronização com Google Calendar

## Data: 14/01/2026

## Problema Identificado

O usuário estava recebendo o erro:
```
"Você precisa estar conectado com o Google para sincronizar com o Calendar"
```

### Causa Raiz
O sistema não encontrou nenhuma conta Google vinculada ao usuário no banco de dados. Isso acontece porque:

1. **O usuário não fez login com Google OAuth** - A integração com Google Calendar requer que o usuário faça login com sua conta Google para que o sistema obtenha os tokens de acesso necessários.

2. **Diferença entre Google Drive e Google Calendar** - O sistema tem integração com Google Drive (para backup), mas o Google Calendar requer os mesmos tokens OAuth do Google.

## Solução Implementada

### 1. Botão "⚙️ Configurar Google"

Adicionado um botão ao lado do botão de sincronização que abre a página de configurações em uma nova aba:

```typescript
<Button
  variant="ghost"
  size="sm"
  onClick={() => window.open('/settings', '_blank')}
  className="gap-2 text-xs"
>
  ⚙️ Configurar Google
</Button>
```

### 2. Mensagem de Erro Melhorada

Melhorada a mensagem de erro para ser mais clara e orientar o usuário:

```typescript
if (data.error && data.error.includes('conectado com o Google')) {
  errorMessage = "Você precisa conectar sua conta Google primeiro. Clique em '⚙️ Configurar Google' acima e faça login com sua conta Google.";
}
```

### 3. Duração Maior do Toast

Aumentada a duração do toast de erro para 7 segundos para dar tempo do usuário ler a mensagem completa:

```typescript
toast({
  variant: "destructive",
  title: "Erro ao sincronizar",
  description: errorMessage,
  duration: 7000, // 7 segundos
});
```

## Como Usar

### Passo 1: Conectar com Google
1. Acesse a página de Alertas: `/alerts`
2. Clique no botão "⚙️ Configurar Google"
3. Na página de Configurações, procure a seção "Backup e Sincronização com Google Drive"
4. Clique em "Entrar com Google"
5. Autorize o aplicativo a acessar sua conta Google

### Passo 2: Sincronizar com Calendar
1. Volte para a página de Alertas
2. Clique em "Sincronizar com Google Calendar"
3. Os eventos serão criados no seu Google Calendar

## Verificação Técnica

### Query no Banco de Dados
```javascript
const account = await prisma.account.findFirst({
  where: {
    userId: session.user.id,
    provider: 'google'
  }
});
```

### Resultado Atual
```
❌ Nenhuma conta Google encontrada!
   O usuário precisa fazer login com Google primeiro.

📊 Contas encontradas: 0
```

### Resultado Esperado (Após Login)
```
✅ Conta Google encontrada!
   Provider: google
   Provider Account ID: 123456789
   Access Token: ✅ Existe
   Refresh Token: ✅ Existe
   Token expirado? ✅ NÃO
```

## Escopos Necessários

O Google OAuth precisa dos seguintes escopos para funcionar:

1. **Google Drive** (já configurado):
   - `https://www.googleapis.com/auth/drive.appdata`
   - `https://www.googleapis.com/auth/drive.file`

2. **Google Calendar** (precisa adicionar):
   - `https://www.googleapis.com/auth/calendar`
   - `https://www.googleapis.com/auth/calendar.events`

## Configuração do NextAuth

Verifique se o arquivo de configuração do NextAuth (`src/lib/auth.ts` ou similar) inclui os escopos do Calendar:

```typescript
GoogleProvider({
  clientId: process.env.GOOGLE_CLIENT_ID!,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  authorization: {
    params: {
      scope: [
        'openid',
        'email',
        'profile',
        'https://www.googleapis.com/auth/drive.appdata',
        'https://www.googleapis.com/auth/drive.file',
        'https://www.googleapis.com/auth/calendar',        // ADICIONAR
        'https://www.googleapis.com/auth/calendar.events', // ADICIONAR
      ].join(' '),
      access_type: 'offline',
      prompt: 'consent',
    },
  },
})
```

## Configuração do Google Cloud Console

1. Acesse: https://console.cloud.google.com/
2. Selecione seu projeto
3. Vá em "APIs e Serviços" > "Biblioteca"
4. Procure por "Google Calendar API"
5. Clique em "Ativar"
6. Vá em "Credenciais"
7. Edite suas credenciais OAuth 2.0
8. Adicione os escopos do Calendar

## Interface Atualizada

### Antes
```
┌─────────────────────────────────────────┐
│ [Sincronizar com Google Calendar]       │
└─────────────────────────────────────────┘
```

### Depois
```
┌─────────────────────────────────────────┐
│ [Sincronizar com Google Calendar]       │
│ [⚙️ Configurar Google]                  │
└─────────────────────────────────────────┘
```

## Fluxo Completo

```
1. Usuário clica em "Sincronizar"
   ↓
2. Sistema verifica se há conta Google
   ↓
3. Se NÃO → Mostra erro com instrução
   ↓
4. Usuário clica em "⚙️ Configurar Google"
   ↓
5. Abre página de Configurações
   ↓
6. Usuário clica em "Entrar com Google"
   ↓
7. Autoriza o aplicativo
   ↓
8. Conta Google é salva no banco
   ↓
9. Volta para Alertas
   ↓
10. Clica em "Sincronizar" novamente
    ↓
11. ✅ Eventos são criados no Calendar
```

## Deploy

✅ Deploy realizado com sucesso
✅ URL: https://financas-neon.vercel.app/alerts
✅ Botão "⚙️ Configurar Google" disponível
✅ Mensagem de erro melhorada

## Próximos Passos

1. **Verificar escopos do NextAuth** - Confirmar se os escopos do Calendar estão incluídos
2. **Ativar Google Calendar API** - No Google Cloud Console
3. **Testar fluxo completo** - Fazer login com Google e sincronizar
4. **Adicionar indicador visual** - Mostrar se o usuário está conectado com Google na página de alertas
5. **Refresh token automático** - Implementar renovação automática do token quando expirar
