# Sistema de Notificações de Trial

## Data: 15/01/2026

## Implementação

### Avisos de Expiração do Trial
O sistema agora envia emails automáticos para usuários em período de teste:

#### Cronograma de Avisos:
1. **7 dias antes** - Primeiro aviso
2. **5 dias antes** - Segundo aviso
3. **3 dias antes** - Terceiro aviso
4. **2 dias antes** - Quarto aviso
5. **1 dia antes** - Último aviso
6. **No dia da expiração** - Email de trial expirado

## Arquivos Modificados

### 1. Cron Job de Verificação
**Arquivo**: `src/app/api/cron/check-licenses/route.ts`

**Mudanças**:
- Adicionada verificação de trials expirando em 5 dias
- Separada lógica de trials de licenças pagas
- Emails específicos para trial (diferentes de licenças)

**Código**:
```typescript
// Verificar trials expirando em 5 dias
const trialsExpiring5Days = await prisma.user.findMany({
  where: {
    licenseStatus: 'trial',
    trialEndsAt: {
      gte: now,
      lte: fiveDaysFromNow,
    },
  },
});

// Enviar email se faltar 5 dias ou menos
if (daysRemaining <= 5 && daysRemaining > 0) {
  await sendEmail({
    to: user.email,
    subject: `⚠️ Seu período de teste expira em ${daysRemaining} ${daysRemaining === 1 ? 'dia' : 'dias'}`,
    html: getTrialExpiringEmailTemplate(user.name, daysRemaining),
  });
}
```

### 2. Templates de Email
**Arquivo**: `src/lib/email.ts`

**Novos Templates**:

#### `getTrialExpiringEmailTemplate(name, daysRemaining)`
- Email enviado quando faltam 5 dias ou menos
- Design com alerta laranja
- Call-to-action: "Ver Planos e Preços"
- Lista de benefícios do sistema

#### `getTrialExpiredEmailTemplate(name)`
- Email enviado quando o trial expira
- Design com alerta vermelho
- Lista de planos disponíveis com preços
- Call-to-action: "Escolher Meu Plano"

## Como Funciona

### Fluxo de Notificações

```
Usuário cria conta
    ↓
Trial de 30 dias inicia
    ↓
Dia 23 (7 dias restantes)
    ↓ Email: "⚠️ Seu período de teste expira em 7 dias"
    ↓
Dia 25 (5 dias restantes)
    ↓ Email: "⚠️ Seu período de teste expira em 5 dias"
    ↓
Dia 27 (3 dias restantes)
    ↓ Email: "⚠️ Seu período de teste expira em 3 dias"
    ↓
Dia 28 (2 dias restantes)
    ↓ Email: "⚠️ Seu período de teste expira em 2 dias"
    ↓
Dia 29 (1 dia restante)
    ↓ Email: "⚠️ Seu período de teste expira em 1 dia"
    ↓
Dia 30 (trial expira)
    ↓ Email: "❌ Seu período de teste expirou"
    ↓ Status muda para: expired
```

### Cron Job

O cron job deve ser executado **diariamente** para verificar:
- Trials expirando em 5 dias ou menos
- Trials expirando em 7 dias (aviso adicional)
- Trials expirados (atualiza status)

**Configuração no Vercel**:
```json
{
  "crons": [
    {
      "path": "/api/cron/check-licenses",
      "schedule": "0 9 * * *"
    }
  ]
}
```

**Horário**: 9h da manhã (UTC) todos os dias

## Conteúdo dos Emails

### Email de Trial Expirando (5 dias ou menos)

**Assunto**: ⚠️ Seu período de teste expira em X dias

**Conteúdo**:
- Saudação personalizada
- Alerta destacado com dias restantes
- Mensagem positiva sobre a experiência
- Lista de benefícios:
  - ✅ Gestão completa de finanças pessoais
  - ✅ Relatórios e análises detalhadas
  - ✅ Previsões financeiras inteligentes
  - ✅ Backup automático no Google Drive
  - ✅ Suporte prioritário
- Botão: "Ver Planos e Preços"
- Link para: `/plans`

### Email de Trial Expirado

**Assunto**: ❌ Seu período de teste expirou

**Conteúdo**:
- Saudação personalizada
- Alerta de expiração
- Agradecimento pela experiência
- Box destacado com benefícios
- Lista de planos com preços:
  - 📅 30 Dias - R$ 29,90
  - 📅 12 Meses - R$ 299,90 (2 meses grátis!)
  - 📅 24 Meses - R$ 499,90 (6 meses grátis!)
  - 📅 36 Meses - R$ 699,90 (12 meses grátis!)
- Botão: "Escolher Meu Plano"
- Link para: `/plans`

## Configuração do Cron

### Opção 1: Vercel Cron (Recomendado)

1. Criar arquivo `vercel.json` na raiz:
```json
{
  "crons": [
    {
      "path": "/api/cron/check-licenses",
      "schedule": "0 9 * * *"
    }
  ]
}
```

2. Adicionar variável de ambiente:
```
CRON_SECRET=seu_token_secreto_aqui
```

3. Deploy no Vercel

### Opção 2: GitHub Actions

Criar `.github/workflows/cron-licenses.yml`:
```yaml
name: Check Licenses Cron

on:
  schedule:
    - cron: '0 9 * * *'  # 9h UTC todos os dias

jobs:
  check-licenses:
    runs-on: ubuntu-latest
    steps:
      - name: Call Cron API
        run: |
          curl -X GET \
            -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}" \
            https://financaszen.com.br/api/cron/check-licenses
```

### Opção 3: Serviço Externo (cron-job.org)

1. Acesse https://cron-job.org
2. Crie novo cron job
3. URL: `https://financaszen.com.br/api/cron/check-licenses`
4. Header: `Authorization: Bearer SEU_TOKEN`
5. Schedule: Diariamente às 9h

## Teste Manual

Para testar o sistema sem esperar o cron:

```bash
curl -X GET \
  -H "Authorization: Bearer SEU_CRON_SECRET" \
  https://financaszen.com.br/api/cron/check-licenses
```

**Resposta esperada**:
```json
{
  "success": true,
  "processed": {
    "licensesExpiringSoon": 0,
    "licensesExpiring30Days": 0,
    "expiredLicenses": 0,
    "trialsExpiring5Days": 2,
    "trialsExpiringSoon": 1,
    "expiredTrials": 0
  }
}
```

## Monitoramento

### Logs
O sistema registra no console:
- ✅ Emails enviados com sucesso
- ❌ Erros ao enviar emails
- 📊 Quantidade de usuários processados

### Verificar no Admin
1. Acesse `/admin/users`
2. Filtre por `licenseStatus: trial`
3. Veja a coluna `trialEndsAt`
4. Usuários com trial expirando aparecem destacados

## Segurança

### Proteção da API
- Endpoint protegido com token secreto
- Apenas requisições com header correto são aceitas
- Token deve estar em variável de ambiente

### Variável de Ambiente
```env
CRON_SECRET=token_secreto_aleatorio_aqui
```

**Gerar token seguro**:
```bash
openssl rand -hex 32
```

## Próximos Passos (Opcional)

### Melhorias Futuras:
- [ ] Dashboard de métricas de conversão
- [ ] A/B testing de emails
- [ ] Notificações in-app além de email
- [ ] SMS para avisos críticos (1 dia antes)
- [ ] Personalização de frequência de avisos
- [ ] Relatório de taxa de conversão trial → pago

---

**Desenvolvido por**: Kiro AI Assistant
**Data**: 15/01/2026
**Versão**: 1.0
