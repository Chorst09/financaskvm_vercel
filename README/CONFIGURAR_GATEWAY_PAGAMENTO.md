# 💳 Configuração do Gateway de Pagamento

## 🎯 Opções Recomendadas

### 1. **Stripe** (Recomendado)
- ✅ API robusta e bem documentada
- ✅ Suporte a PIX, cartão, boleto
- ✅ Webhooks confiáveis
- ✅ Dashboard completo
- ✅ Suporte internacional

### 2. **Mercado Pago**
- ✅ Popular no Brasil
- ✅ PIX nativo
- ✅ Checkout transparente

### 3. **Asaas**
- ✅ Focado em SaaS
- ✅ Recorrência nativa
- ✅ Preços competitivos

## 🔧 Configuração do Stripe

### Passo 1: Criar Conta no Stripe
1. Acesse [stripe.com](https://stripe.com)
2. Crie sua conta
3. Complete a verificação da empresa
4. Ative os métodos de pagamento brasileiros

### Passo 2: Obter Chaves da API
1. Acesse o Dashboard do Stripe
2. Vá em **Developers > API Keys**
3. Copie as chaves:
   - **Publishable Key** (pk_test_... ou pk_live_...)
   - **Secret Key** (sk_test_... ou sk_live_...)

### Passo 3: Configurar Variáveis de Ambiente
Adicione no `.env.local`:

```env
# Stripe Configuration
STRIPE_PUBLISHABLE_KEY=pk_test_sua_chave_publica_aqui
STRIPE_SECRET_KEY=sk_test_sua_chave_secreta_aqui
STRIPE_WEBHOOK_SECRET=whsec_sua_webhook_secret_aqui
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_sua_chave_publica_aqui
```

### Passo 4: Configurar Webhooks
1. No Dashboard do Stripe, vá em **Developers > Webhooks**
2. Clique em **Add endpoint**
3. URL: `https://seu-dominio.com/api/webhooks/stripe`
4. Eventos para escutar:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`

### Passo 5: Instalar Dependências
```bash
npm install stripe @stripe/stripe-js
```

## 🔄 Fluxo de Pagamento

### Para Licenças Únicas:
1. Usuário seleciona plano
2. Cria Payment Intent no Stripe
3. Processa pagamento
4. Webhook confirma pagamento
5. Ativa licença no sistema

### Para Assinaturas Recorrentes:
1. Usuário seleciona plano
2. Cria Customer no Stripe
3. Cria Subscription
4. Webhook gerencia renovações
5. Sistema atualiza status automaticamente

## 📊 Métodos de Pagamento Suportados

### Stripe Brasil:
- 💳 **Cartão de Crédito** (Visa, Mastercard, Elo, etc.)
- 💳 **Cartão de Débito**
- 🏦 **PIX** (instantâneo)
- 📄 **Boleto Bancário**
- 💰 **Transferência Bancária**

## 💰 Custos Aproximados

### Stripe:
- **Cartão**: 3,4% + R$ 0,40 por transação
- **PIX**: 0,99% (mín. R$ 0,01)
- **Boleto**: R$ 2,95 por boleto

### Mercado Pago:
- **Cartão**: 4,99% + R$ 0,40
- **PIX**: 0,99%
- **Boleto**: R$ 3,49

### Asaas:
- **Cartão**: 2,9% + R$ 0,49
- **PIX**: 0,5%
- **Boleto**: R$ 1,99

## 🔐 Segurança

### Boas Práticas:
- ✅ Nunca expor chaves secretas no frontend
- ✅ Validar webhooks com assinatura
- ✅ Usar HTTPS em produção
- ✅ Implementar rate limiting
- ✅ Logs de auditoria

## 🚀 Próximos Passos

1. **Escolher Gateway**: Recomendo Stripe para começar
2. **Criar Conta**: Registrar e verificar empresa
3. **Implementar API**: Seguir documentação específica
4. **Testar**: Usar modo sandbox/test
5. **Deploy**: Ativar modo produção
6. **Monitorar**: Acompanhar transações e webhooks

## 📞 Suporte

- **Stripe**: Excelente documentação e suporte
- **Mercado Pago**: Suporte em português
- **Asaas**: Focado em desenvolvedores brasileiros

## 🔗 Links Úteis

- [Stripe Docs](https://stripe.com/docs)
- [Mercado Pago Docs](https://www.mercadopago.com.br/developers)
- [Asaas Docs](https://docs.asaas.com/)