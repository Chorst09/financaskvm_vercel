# Configurar avisos via WhatsApp

Esta implementação usa a **WhatsApp Cloud API** (Meta) para enviar avisos automáticos de:
- Contas a vencer (previsões em `forecast_items`)
- Limite de cartão (uso do limite nas tabelas de cartões)
- Manutenções de veículos agendadas

## Variáveis de ambiente
Adicione no `.env.local` / Vercel:
- `WHATSAPP_TOKEN` — token permanente ou de longo prazo da Meta.
- `WHATSAPP_PHONE_NUMBER_ID` — ID do número do WhatsApp Business.
- `WHATSAPP_GRAPH_VERSION` (opcional, padrão `v20.0`).
- `WHATSAPP_DUE_DAYS` (opcional, padrão `7`) — janela para contas a vencer.
- `WHATSAPP_MAINT_DAYS` (opcional, padrão `30`) — janela de manutenções.
- `WHATSAPP_CARD_THRESHOLD` (opcional, padrão `0.8`) — percentual de uso do limite para alertar.
- `CRON_SECRET` já existente para proteger as rotas de cron.

## Como habilitar para um usuário
1) Autentique-se no app.
2) Salve o telefone e o opt-in:
```bash
curl -X PATCH https://<seu-dominio>/api/whatsapp/settings \
  -H "Content-Type: application/json" \
  --cookie "next-auth.session-token=<token>" \
  -d '{ "phone": "11988887777", "countryCode": "55", "optIn": true }'
```
3) Envie um teste rápido:
```bash
curl -X POST https://<seu-dominio>/api/whatsapp/test \
  --cookie "next-auth.session-token=<token>"
```
Se as variáveis não estiverem configuradas, o envio roda em **modo preview** (apenas log).

## Agendamento (cron)
Chame a rota protegida com o `CRON_SECRET`:
```bash
curl -X GET https://<seu-dominio>/api/cron/whatsapp-reminders \
  -H "Authorization: Bearer $CRON_SECRET"
```
Integre essa chamada no agendador que já dispara os demais crons (ex.: Vercel Cron, Cloudflare Worker, GitHub Actions).

## Estrutura criada no D1
- Tabela `whatsapp_subscriptions` (criada automaticamente): `userId`, `phone`, `countryCode`, `optIn`, `verifiedAt`, `lastNotifiedAt`, `createdAt`, `updatedAt`.
- Índice em `optIn` para filtrar assinantes.

## O que é enviado
- **Contas a vencer**: próximas `WHATSAPP_DUE_DAYS` (padrão 7) e atrasadas.
- **Cartões**: cartões com uso >= `WHATSAPP_CARD_THRESHOLD` (padrão 80%).
- **Manutenções**: agendadas para os próximos `WHATSAPP_MAINT_DAYS` (padrão 30).

Para parar de receber, basta fazer `PATCH /api/whatsapp/settings` com `optIn: false`.
