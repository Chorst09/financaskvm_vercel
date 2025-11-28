# 💳 Integração com Gateway de Pagamento

## 🎯 Visão Geral

O sistema está preparado para integração com os principais gateways de pagamento do Brasil:

- ✅ **Stripe** (Internacional)
- ✅ **Mercado Pago** (Brasil)
- ✅ **PagSeguro** (Brasil)
- ✅ **Asaas** (Brasil)

## 🚀 Fluxo Automático

```
1. Cliente escolhe plano → /license-expired
2. Cliente clica em "Escolher Plano"
3. Sistema cria checkout → /api/checkout/create
4. Cliente é redirecionado para gateway
5. Cliente faz o pagamento
6. Gateway envia webhook → /api/webhooks/payment
7. Sistema cria licença automaticamente
8. Cliente recebe email de confirmação
9. Cliente pode acessar o sistema
```

## 📋 Opção 1: Stripe (Recomendado para Internacional)

### Instalação

```bash
npm install stripe
```

### Configuração

```env
# .env.local
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

### Passo a Passo

1. **Criar conta**: https://dashboard.stripe.com/register
2. **Obter chaves**: Dashboard → Developers → API keys
3. **Configurar webhook**: Dashboard → Developers → Webhooks
   - URL: `https://seu-dominio.com/api/webhooks/payment`
   - Eventos: `checkout.session.completed`

4. **Descomentar código em**:
   - `src/app/api/checkout/create/route.ts` (linhas 35-60)
   - `src/app/api/webhooks/payment/route.ts` (linhas 18-32)

### Teste

```bash
# Instalar CLI do Stripe
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Testar webhook localmente
stripe listen --forward-to localhost:3003/api/webhooks/payment
```

## 📋 Opção 2: Mercado Pago (Recomendado para Brasil)

### Instalação

```bash
npm install mercadopago
```

### Configuração

```env
# .env.local
MERCADOPAGO_ACCESS_TOKEN=APP_USR-xxxxxxxxxxxxx
MERCADOPAGO_PUBLIC_KEY=APP_USR-xxxxxxxxxxxxx
```

### Passo a Passo

1. **Criar conta**: https://www.mercadopago.com.br/developers
2. **Criar aplicação**: Suas integrações → Criar aplicação
3. **Obter credenciais**: Credenciais de produção
4. **Configurar webhook**: Webhooks → Adicionar URL
   - URL: `https://seu-dominio.com/api/webhooks/payment`
   - Eventos: `payment`

5. **Descomentar código em**:
   - `src/app/api/checkout/create/route.ts` (linhas 63-95)
   - `src/app/api/webhooks/payment/route.ts` (linhas 35-48)

### Teste

```bash
# Usar credenciais de teste
# Cartões de teste: https://www.mercadopago.com.br/developers/pt/docs/checkout-pro/additional-content/test-cards
```

## 📋 Opção 3: PagSeguro

### Instalação

```bash
npm install pagseguro-nodejs-sdk
```

### Configuração

```env
# .env.local
PAGSEGURO_EMAIL=seu-email@exemplo.com
PAGSEGURO_TOKEN=xxxxxxxxxxxxx
```

### Documentação

https://dev.pagseguro.uol.com.br/reference/checkout-transparente

## 📋 Opção 4: Asaas (Recomendado para Recorrência)

### Instalação

```bash
npm install asaas
```

### Configuração

```env
# .env.local
ASAAS_API_KEY=xxxxxxxxxxxxx
```

### Documentação

https://docs.asaas.com/reference/introducao

## 🧪 Teste Manual (Desenvolvimento)

Para testar sem gateway de pagamento:

```bash
# Criar licença de teste via API
curl -X POST http://localhost:3003/api/webhooks/payment \
  -H "Content-Type: application/json" \
  -d '{
    "action": "test_payment",
    "userId": "ID_DO_USUARIO",
    "planId": "ID_DO_PLANO",
    "amount": 299.90
  }'
```

## 📝 Checklist de Implementação

### Antes de ir para produção:

- [ ] Escolher gateway de pagamento
- [ ] Criar conta no gateway
- [ ] Obter credenciais de produção
- [ ] Configurar variáveis de ambiente
- [ ] Descomentar código do gateway escolhido
- [ ] Configurar webhook no gateway
- [ ] Testar pagamento em ambiente de teste
- [ ] Testar webhook localmente
- [ ] Testar em produção com valor baixo
- [ ] Remover endpoint de teste (`test_payment`)
- [ ] Configurar chave PIX para pagamento manual
- [ ] Configurar email de suporte

## 🔒 Segurança

### Validação de Webhook

Sempre valide a assinatura do webhook:

**Stripe:**
```typescript
const sig = request.headers.get('stripe-signature');
const event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
```

**Mercado Pago:**
```typescript
const xSignature = request.headers.get('x-signature');
const xRequestId = request.headers.get('x-request-id');
// Validar assinatura conforme documentação
```

### Variáveis de Ambiente

Nunca commite as chaves secretas! Use `.env.local`:

```env
# ❌ NUNCA FAÇA ISSO
STRIPE_SECRET_KEY=sk_live_xxxxx

# ✅ FAÇA ISSO
# Configure no servidor de produção
```

## 💰 Cusas dos Gateways

| Gateway | Taxa por Transação | Taxa Mensal |
|---------|-------------------|-------------|
| Stripe | 3.4% + R$ 0,40 | R$ 0 |
| Mercado Pago | 4.99% | R$ 0 |
| PagSeguro | 4.99% | R$ 0 |
| Asaas | 1.99% | R$ 0 |

## 📊 Monitoramento

Após implementar, monitore:

- Taxa de conversão (checkouts iniciados vs pagos)
- Tempo médio de pagamento
- Taxa de abandono de carrinho
- Chargebacks
- Pagamentos pendentes

## 🆘 Suporte

- Stripe: https://support.stripe.com
- Mercado Pago: https://www.mercadopago.com.br/developers/pt/support
- PagSeguro: https://dev.pagseguro.uol.com.br/
- Asaas: https://ajuda.asaas.com/

## 📚 Recursos Adicionais

- [Stripe Checkout](https://stripe.com/docs/payments/checkout)
- [Mercado Pago Checkout Pro](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro)
- [PagSeguro Checkout Transparente](https://dev.pagseguro.uol.com.br/reference/checkout-transparente)
- [Asaas Cobrança](https://docs.asaas.com/reference/criar-nova-cobranca)
