# Como Ativar a Google Calendar API

## Problema
A sincronização retornou 0 eventos de 14 tentativas, indicando que a Google Calendar API pode não estar ativada.

## Solução: Ativar a API

### Passo 1: Acessar Google Cloud Console
1. Acesse: https://console.cloud.google.com/
2. Selecione seu projeto

### Passo 2: Ativar Google Calendar API
1. No menu lateral, clique em **"APIs e Serviços"** > **"Biblioteca"**
2. Na barra de pesquisa, digite: **"Google Calendar API"**
3. Clique no resultado **"Google Calendar API"**
4. Clique no botão **"ATIVAR"**
5. Aguarde alguns segundos até a API ser ativada

### Passo 3: Verificar Escopos OAuth
1. Vá em **"APIs e Serviços"** > **"Tela de consentimento OAuth"**
2. Clique em **"EDITAR APP"**
3. Vá até a seção **"Escopos"**
4. Clique em **"ADICIONAR OU REMOVER ESCOPOS"**
5. Procure e marque:
   - `https://www.googleapis.com/auth/calendar.events`
   - `https://www.googleapis.com/auth/calendar`
6. Clique em **"ATUALIZAR"**
7. Clique em **"SALVAR E CONTINUAR"**

### Passo 4: Reconectar sua Conta
Após ativar a API, você precisa reconectar sua conta Google para obter os novos escopos:

1. Acesse: https://financas-neon.vercel.app/alerts
2. Se estiver conectado, primeiro desconecte:
   - Vá em Configurações
   - Clique em "Sair" do Google
3. Volte para /alerts
4. Clique em "⚙️ Conectar com Google"
5. Autorize novamente o aplicativo
6. Agora você verá uma tela pedindo permissão para acessar o Calendar
7. Clique em "Permitir"

### Passo 5: Testar Sincronização
1. Na página de alertas, clique em "Sincronizar com Google Calendar"
2. Verifique se aparece "X eventos sincronizados" (onde X > 0)
3. Abra seu Google Calendar: https://calendar.google.com/
4. Verifique se os eventos foram criados

## Verificar APIs Ativadas

Para ver quais APIs estão ativadas:
1. Vá em **"APIs e Serviços"** > **"Painel"**
2. Você deve ver:
   - ✅ Google Calendar API
   - ✅ Google Drive API
   - ✅ Google+ API (ou People API)

## Erros Comuns

### Erro: "Calendar API has not been used in project"
**Solução**: Ative a Google Calendar API conforme Passo 2

### Erro: "Insufficient Permission"
**Solução**: 
1. Verifique os escopos OAuth (Passo 3)
2. Reconecte sua conta (Passo 4)

### Erro: "Invalid Credentials"
**Solução**:
1. Verifique se GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET estão corretos no Vercel
2. Reconecte sua conta

## Logs para Debug

Após fazer as alterações, tente sincronizar novamente e verifique os logs no console do navegador (F12):

```
🔄 Sincronizando com Google Calendar...
   IDs recebidos: [...]
   Previsões encontradas: 14
   Conta Google encontrada: true
   Token de acesso: true
   Criando evento: Teste - Vence Hoje em 2026-01-14...
   ✅ Evento criado: abc123xyz
   ...
   Resultado: 14/14 eventos criados
```

Se aparecer erros, eles mostrarão qual é o problema específico.

## Checklist

- [ ] Google Calendar API ativada no Google Cloud Console
- [ ] Escopos do OAuth incluem `calendar.events`
- [ ] Conta Google reconectada após ativar API
- [ ] Teste de sincronização realizado
- [ ] Eventos aparecem no Google Calendar

## Próximos Passos

Depois de ativar a API e reconectar:
1. Teste criar um evento manualmente
2. Verifique se aparece no Calendar
3. Se funcionar, todos os 14 eventos serão sincronizados
