# Configuração do Google Calendar

## Visão Geral

O sistema agora possui integração com o Google Calendar para sincronizar automaticamente as previsões com data de vencimento. Além disso, há um sistema de alertas que notifica sobre vencimentos próximos e atrasados.

## Funcionalidades

### 1. Alertas de Vencimento no Dashboard

O dashboard agora exibe um card de "Alertas de Vencimento" que mostra:

- **Vencidos**: Previsões com data de vencimento já passada (em vermelho)
- **Vence Hoje**: Previsões que vencem no dia atual (em laranja)
- **Próximos 7 dias**: Previsões que vencerão nos próximos 7 dias (em azul)

Cada alerta mostra:
- Descrição da previsão
- Valor (receita ou despesa)
- Categoria
- Data de vencimento
- Quantos dias faltam ou quantos dias está atrasado

### 2. Sincronização com Google Calendar

Você pode sincronizar suas previsões com vencimento diretamente para o Google Calendar:

**No Dashboard:**
- Clique no botão "Sincronizar com Google Calendar" no card de alertas
- Todos os alertas visíveis serão adicionados ao seu calendário

**Características dos eventos criados:**
- Título: 💰 [Descrição da previsão]
- Descrição: Detalhes completos (tipo, valor, categoria)
- Data: Data de vencimento
- Lembretes automáticos:
  - Email: 1 dia antes
  - Popup: 1 hora antes
- Cores:
  - Verde: Receitas
  - Vermelho: Despesas

### 3. Requisitos

Para usar a sincronização com Google Calendar, você precisa:

1. **Estar logado com Google**: Faça login usando sua conta Google
2. **Permissões**: Na primeira vez, você precisará autorizar o acesso ao Google Calendar
3. **Previsões com vencimento**: Apenas previsões que possuem data de vencimento serão sincronizadas

## Como Configurar

### Passo 1: Habilitar Google Calendar API

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/)
2. Selecione seu projeto (ou crie um novo)
3. Vá em "APIs e Serviços" > "Biblioteca"
4. Procure por "Google Calendar API"
5. Clique em "Ativar"

### Passo 2: Atualizar Credenciais OAuth

As credenciais OAuth já estão configuradas, mas você precisa garantir que o escopo do Calendar está incluído:

1. Vá em "APIs e Serviços" > "Credenciais"
2. Clique no seu OAuth 2.0 Client ID
3. Verifique se as URIs de redirecionamento incluem:
   - `https://www.financaszen.com.br/api/auth/callback/google`
   - `http://localhost:3003/api/auth/callback/google` (para desenvolvimento)

### Passo 3: Fazer Login com Google

1. Faça logout do sistema (se estiver logado)
2. Na tela de login, clique em "Entrar com Google"
3. Autorize as permissões solicitadas (incluindo acesso ao Calendar)
4. Você será redirecionado para o dashboard

### Passo 4: Usar os Alertas

1. No dashboard, você verá o card "Alertas de Vencimento"
2. Revise os vencimentos próximos e atrasados
3. Clique em "Sincronizar com Google Calendar" para adicionar ao calendário
4. Você pode dispensar alertas individuais clicando no "X"

## API Endpoints

### GET /api/alerts/due-dates

Retorna alertas de vencimento categorizados.

**Query Parameters:**
- `days` (opcional): Número de dias à frente para buscar (padrão: 7)

**Resposta:**
```json
{
  "alerts": {
    "overdue": [...],
    "today": [...],
    "upcoming": [...]
  },
  "summary": {
    "total": 5,
    "overdue": 1,
    "today": 2,
    "upcoming": 2,
    "totalAmount": {
      "overdue": 150.00,
      "today": 300.00,
      "upcoming": 450.00
    }
  }
}
```

### POST /api/calendar/sync

Sincroniza previsões com o Google Calendar.

**Body:**
```json
{
  "forecastIds": ["id1", "id2", "id3"]
}
```

**Resposta:**
```json
{
  "success": true,
  "synced": 3,
  "total": 3,
  "events": [
    {
      "forecastId": "id1",
      "eventId": "google-event-id",
      "description": "Fatura Cartão"
    }
  ]
}
```

## Solução de Problemas

### Erro: "Você precisa estar conectado com o Google"

**Solução**: Faça logout e login novamente usando a opção "Entrar com Google"

### Erro: "Insufficient Permission"

**Solução**: 
1. Revogue o acesso em https://myaccount.google.com/permissions
2. Faça login novamente e autorize todas as permissões

### Alertas não aparecem

**Solução**:
1. Verifique se suas previsões têm data de vencimento definida
2. Atualize a página do dashboard
3. Verifique se a data de vencimento está dentro dos próximos 7 dias

### Eventos duplicados no Calendar

**Solução**: O sistema não verifica duplicatas. Evite sincronizar os mesmos alertas múltiplas vezes.

## Boas Práticas

1. **Defina datas de vencimento**: Sempre que criar uma previsão importante, defina a data de vencimento
2. **Revise diariamente**: Acesse o dashboard diariamente para ver os alertas
3. **Sincronize regularmente**: Sincronize novos vencimentos com o Calendar semanalmente
4. **Não ignore alertas críticos**: Vencimentos atrasados devem ser tratados com prioridade

## Próximas Melhorias

- [ ] Notificações por email
- [ ] Notificações push no navegador
- [ ] Sincronização automática (sem precisar clicar no botão)
- [ ] Atualização de eventos já sincronizados
- [ ] Exclusão de eventos quando a previsão for removida
- [ ] Integração com outros calendários (Outlook, Apple Calendar)
