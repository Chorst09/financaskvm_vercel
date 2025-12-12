# 💳 Configuração do Mercado Pago

## 🎯 Por que Mercado Pago?

- ✅ **Líder no Brasil** - Mais de 80% de market share
- ✅ **PIX Nativo** - Pagamento instantâneo
- ✅ **Checkout Transparente** - Usuário não sai do seu site
- ✅ **Parcelamento sem Juros** - Até 12x sem juros
- ✅ **Antifraude Robusto** - Proteção avançada
- ✅ **Suporte em Português** - Atendimento nacional

## 🔧 Passo a Passo da Configuração

### 1. Criar Conta no Mercado Pago
1. Acesse [mercadopago.com.br](https://www.mercadopago.com.br)
2. Clique em **"Quero vender"**
3. Crie sua conta empresarial
4. Complete a verificação da empresa
5. Ative sua conta para receber pagamentos

### 2. Obter Credenciais da API
1. Acesse [developers.mercadopago.com](https://www.mercadopago.com.br/developers)
2. Vá em **"Suas integrações"**
3. Clique em **"Criar aplicação"**
4. Escolha **"Pagamentos online"**
5. Copie as credenciais:
   - **Public Key** (TEST e PROD)
   - **Access Token** (TEST e PROD)

### 3. Configurar Variáveis de Ambiente

Adicione no `.env.local`:
```env
# Mercado Pago Configuration
MERCADOPAGO_ACCESS_TOKEN=TEST-sua_access_token_aqui
MERCADOPAGO_PUBLIC_KEY=TEST-sua_public_key_aqui
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=TEST-sua_public_key_aqui

# Para produção (quando estiver pronto)
# MERCADOPAGO_ACCESS_TOKEN=APP_USR-sua_access_token_prod
# MERCADOPAGO_PUBLIC_KEY=APP_USR-sua_public_key_prod
# NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=APP_USR-sua_public_key_prod

# Webhook
MERCADOPAGO_WEBHOOK_SECRET=sua_webhook_secret_aqui
```

### 4. Configurar Webhooks (Notificações)
1. No painel do Mercado Pago, vá em **"Webhooks"**
2. Adicione a URL: `https://seu-dominio.com/api/webhooks/mercadopago`
3. Selecione os eventos:
   - `payment` (pagamentos)
   - `merchant_order` (pedidos)

### 5. Instalar SDK
```bash
npm install mercadopago
```

## 💰 Métodos de Pagamento Disponíveis

### 💳 Cartão de Crédito
- Visa, Mastercard, Elo, Hipercard, American Express
- Parcelamento até 12x (com ou sem juros)
- Checkout transparente (sem redirecionamento)

### 🏦 PIX
- Pagamento instantâneo 24/7
- QR Code ou Pix Copia e Cola
- Confirmação em tempo real

### 📄 Boleto Bancário
- Vencimento configurável
- Desconto por antecipação
- Juros e multa por atraso

### 💰 Saldo Mercado Pago
- Usuários podem pagar com saldo da conta
- Sem taxas adicionais

## 💸 Custos e Taxas

### Cartão de Crédito:
- **À vista**: 4,99% + R$ 0,40
- **Parcelado**: 5,99% + R$ 0,40

### PIX:
- **Taxa**: 0,99% por transação
- **Mínimo**: R$ 0,01

### Boleto:
- **Taxa fixa**: R$ 3,49 por boleto

### Saldo Mercado Pago:
- **Gratuito** para o vendedor

## 🔄 Fluxo de Pagamento

### 1. Pagamento Único (Licenças):
```
Usuário → Seleciona Plano → Cria Preferência → Processa Pagamento → Webhook → Ativa Licença
```

### 2. Assinatura Recorrente:
```
Usuário → Cria Assinatura → Primeiro Pagamento → Renovação Automática → Webhook → Atualiza Status
```

## 🔐 Segurança

### Validações Obrigatórias:
- ✅ Verificar assinatura do webhook
- ✅ Validar valores no servidor
- ✅ Usar HTTPS em produção
- ✅ Rate limiting nas APIs
- ✅ Logs de auditoria

### Antifraude:
- ✅ Device ID (fingerprint)
- ✅ Análise comportamental
- ✅ Verificação de dados

## 📊 Dashboard e Relatórios

### No Painel Mercado Pago:
- 📈 **Vendas em tempo real**
- 💰 **Saldo disponível**
- 📋 **Relatórios detalhados**
- 🔄 **Estornos e disputas**
- 📱 **App mobile para acompanhar**

## 🚀 Vantagens para SaaS

### Para Licenças:
- ✅ **Checkout rápido** - Conversão alta
- ✅ **PIX instantâneo** - Ativação imediata
- ✅ **Parcelamento** - Tickets maiores
- ✅ **Recuperação** - Retry automático

### Para Usuários:
- ✅ **Confiança** - Marca conhecida
- ✅ **Facilidade** - Login com MP
- ✅ **Variedade** - Múltiplas formas
- ✅ **Segurança** - Dados protegidos

## 📞 Suporte

### Canais Disponíveis:
- 📧 **Email**: developers@mercadopago.com
- 💬 **Chat**: No painel do desenvolvedor
- 📚 **Documentação**: Muito completa em português
- 🎥 **Tutoriais**: Vídeos explicativos

## 🔗 Links Importantes

- [Documentação Oficial](https://www.mercadopago.com.br/developers/pt)
- [SDK Node.js](https://github.com/mercadopago/sdk-nodejs)
- [Checkout Pro](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro/landing)
- [Checkout API](https://www.mercadopago.com.br/developers/pt/docs/checkout-api/landing)
- [Webhooks](https://www.mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks)

## ⚡ Próximos Passos

1. **Criar conta** no Mercado Pago
2. **Obter credenciais** de teste
3. **Implementar** integração básica
4. **Testar** com cartões de teste
5. **Configurar** webhooks
6. **Homologar** com Mercado Pago
7. **Ativar** modo produção

## 🧪 Dados para Teste

### Cartões de Teste:
- **Visa**: 4509 9535 6623 3704
- **Mastercard**: 5031 7557 3453 0604
- **Elo**: 5067 2686 5051 7446

### PIX de Teste:
- Usar CPF: 12345678909
- Qualquer email válido

### Status de Teste:
- **approved**: Pagamento aprovado
- **pending**: Pagamento pendente
- **rejected**: Pagamento rejeitado