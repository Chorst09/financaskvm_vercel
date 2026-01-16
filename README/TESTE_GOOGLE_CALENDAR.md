# 📅 Como Testar Integração com Google Calendar

**Data**: 14/01/2026  
**Status**: ✅ Configurado e Pronto para Testar

## ✅ Pré-requisitos

- ✅ Google Client ID configurado
- ✅ Google Client Secret configurado
- ✅ Escopo do Calendar autorizado
- ✅ Sistema funcionando

## 🎯 Formas de Testar

### Opção 1: Sincronizar Alertas de Vencimento (RECOMENDADO)

Esta é a forma mais completa de testar.

#### Passo 1: Criar Transações com Vencimento

1. Acesse: https://financas-neon.vercel.app/transactions
2. Crie algumas transações com **data de vencimento futura**:
   - Exemplo: Conta de luz - Vence em 5 dias
   - Exemplo: Aluguel - Vence em 10 dias
   - Exemplo: Internet - Vence em 15 dias

#### Passo 2: Acessar Página de Alertas

1. Acesse: https://financas-neon.vercel.app/alerts
2. Você verá a lista de transações próximas do vencimento

#### Passo 3: Sincronizar com Google Calendar

1. Procure o botão: **"Sincronizar com Google Calendar"**
2. Clique no botão
3. **Primeira vez**: Você será redirecionado para autorizar o Google
   - Faça login com sua conta Google
   - Autorize o acesso ao Calendar
   - Você será redirecionado de volta
4. **Após autorização**: Os eventos serão criados automaticamente
5. Você verá uma mensagem: "X evento(s) adicionado(s) ao Google Calendar"

#### Passo 4: Verificar no Google Calendar

1. Abra: https://calendar.google.com
2. Procure pelos eventos criados
3. Eles devem aparecer com:
   - Título da transação
   - Data de vencimento
   - Descrição com valor

---

### Opção 2: Adicionar Manutenção de Veículo

Se você tem veículos cadastrados:

#### Passo 1: Acessar Veículos

1. Acesse: https://financas-neon.vercel.app/vehicles
2. Selecione um veículo que tenha próxima manutenção

#### Passo 2: Adicionar ao Calendar

1. Procure o card: **"Adicionar ao Google Calendar"**
2. Clique no botão
3. Autorize o Google (se for primeira vez)
4. A manutenção será adicionada ao seu calendário

---

### Opção 3: Teste Direto via API

Para testar diretamente a API:

#### Criar Evento de Teste

```bash
curl -X POST https://financas-neon.vercel.app/api/google-calendar \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Teste de Evento",
    "description": "Evento de teste do Google Calendar",
    "startDateTime": "2026-01-20T10:00:00",
    "endDateTime": "2026-01-20T11:00:00"
  }'
```

Ou use o Postman/Insomnia com:
- **URL**: `https://financas-neon.vercel.app/api/google-calendar`
- **Método**: POST
- **Body**:
```json
{
  "title": "Teste de Evento",
  "description": "Evento de teste",
  "startDateTime": "2026-01-20T10:00:00",
  "endDateTime": "2026-01-20T11:00:00"
}
```

---

## 🔍 Verificar se Funcionou

### No Google Calendar

1. Abra: https://calendar.google.com
2. Procure pelos eventos na data especificada
3. Clique no evento para ver detalhes

### No Sistema

1. Você deve ver mensagem de sucesso
2. Toast notification: "Sincronizado com sucesso!"
3. Número de eventos adicionados

---

## ❓ Problemas Comuns

### 1. "Você precisa estar conectado com o Google"

**Causa**: Não fez login com Google ou não autorizou o Calendar  
**Solução**:
1. Faça logout do sistema
2. Faça login novamente usando "Entrar com Google"
3. Autorize o acesso ao Calendar quando solicitado

### 2. "Tokens não encontrados"

**Causa**: Primeira vez usando ou tokens expiraram  
**Solução**:
1. Clique no botão de sincronizar
2. Você será redirecionado para autorizar
3. Após autorizar, tente novamente

### 3. "Erro ao sincronizar"

**Causa**: Problema de permissões ou API  
**Solução**:
1. Verifique se as credenciais estão corretas na Vercel
2. Verifique se a API do Calendar está habilitada no Google Cloud Console
3. Veja os logs da Vercel para mais detalhes

### 4. Eventos não aparecem no Calendar

**Causa**: Pode estar em outro calendário ou data errada  
**Solução**:
1. Verifique se está olhando o calendário correto (primary)
2. Verifique a data dos eventos
3. Atualize a página do Google Calendar

---

## 🔧 Configuração Adicional (Se Necessário)

### Verificar Credenciais na Vercel

1. Acesse: https://vercel.com/chorstconsult-6872s-projects/financas-neon
2. Vá em **Settings** → **Environment Variables**
3. Verifique se existem:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID`

### Habilitar API do Calendar no Google Cloud

1. Acesse: https://console.cloud.google.com
2. Selecione seu projeto
3. Vá em **APIs & Services** → **Library**
4. Procure por "Google Calendar API"
5. Clique em **Enable** (se não estiver habilitada)

### Adicionar Escopo no OAuth

1. No Google Cloud Console
2. Vá em **APIs & Services** → **Credentials**
3. Clique no seu OAuth 2.0 Client ID
4. Em **Authorized redirect URIs**, adicione:
   - `https://financas-neon.vercel.app/api/auth/callback/google`
5. Em **Scopes**, certifique-se de ter:
   - `https://www.googleapis.com/auth/calendar.events`
   - `https://www.googleapis.com/auth/calendar`

---

## 📊 O Que Será Sincronizado

### Transações com Vencimento

- **Título**: Nome da transação
- **Data**: Data de vencimento
- **Descrição**: Valor e categoria
- **Lembrete**: 1 dia antes

### Manutenções de Veículos

- **Título**: "Manutenção - [Nome do Veículo]"
- **Data**: Data da próxima revisão
- **Descrição**: Tipo de manutenção e quilometragem

### Previsões Futuras

- **Título**: Nome da previsão
- **Data**: Data prevista
- **Descrição**: Valor estimado

---

## ✅ Checklist de Teste

- [ ] Criei transações com vencimento futuro
- [ ] Acessei a página de alertas
- [ ] Cliquei em "Sincronizar com Google Calendar"
- [ ] Autorizei o acesso ao Google (se primeira vez)
- [ ] Vi mensagem de sucesso
- [ ] Abri o Google Calendar
- [ ] Encontrei os eventos criados
- [ ] Verifiquei os detalhes dos eventos
- [ ] Testei editar um evento no Calendar
- [ ] Testei deletar um evento no Calendar

---

## 🎯 Resultado Esperado

Quando tudo funcionar:

- ✅ Eventos aparecem no Google Calendar
- ✅ Datas corretas
- ✅ Descrições completas
- ✅ Lembretes configurados
- ✅ Sincronização automática

---

## 📞 Precisa de Ajuda?

Se algo não funcionar:

1. **Tire prints** da tela de erro
2. **Verifique os logs** da Vercel
3. **Me envie** as informações para eu ajudar

Ou:

- **Documentação Google Calendar API**: https://developers.google.com/calendar
- **Suporte Google Cloud**: https://cloud.google.com/support

---

**Última atualização**: 14/01/2026  
**Status**: ✅ Pronto para testar

