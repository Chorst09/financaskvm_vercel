# Correção de Erro no Pagamento - Resolvido ✅

## 🐛 Problema Identificado

Quando o usuário clicava em "Cartão, PIX ou Boleto" na página de checkout, ocorria um erro 500:

```
[PAYMENT] Erro na resposta da API: {"error":"Erro ao criar preferência de pagamento"}
```

## 🔍 Causa Raiz

A API `/api/payments/create-public-intent` estava tentando criar uma licença pendente no banco de dados, mas estava faltando campos obrigatórios:

1. **licenseKey** - Campo obrigatório e único (não estava sendo gerado)
2. **expiryDate** - Campo obrigatório (estava usando `endDate` incorreto)
3. **paymentAmount** - Campo obrigatório (não estava sendo preenchido)

### Schema do Banco (License)
```prisma
model License {
  id            String    @id @default(cuid())
  userId        String
  planId        String
  licenseKey    String    @unique // ❌ FALTANDO
  status        String    @default("active")
  startDate     DateTime  @default(now())
  expiryDate    DateTime  // ❌ FALTANDO (estava usando endDate)
  paymentAmount Float     // ❌ FALTANDO
  paymentStatus String    @default("pending")
  // ...
}
```

## ✅ Solução Implementada

### Arquivo: `src/app/api/payments/create-public-intent/route.ts`

**ANTES:**
```typescript
license = await prisma.license.create({
  data: {
    userId: user.id,
    planId: planId,
    status: 'pending',
    startDate: new Date(),
    endDate: new Date(...), // ❌ Campo errado
    // ❌ Faltando licenseKey
    // ❌ Faltando expiryDate
    // ❌ Faltando paymentAmount
  },
});
```

**DEPOIS:**
```typescript
// Gerar chave temporária da licença
const tempLicenseKey = `TEMP_${user.id.substring(0, 8)}_${planId.substring(0, 8)}_${Date.now()}`;

// Calcular data de expiração
const startDate = new Date();
const expiryDate = new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000);

license = await prisma.license.create({
  data: {
    userId: user.id,
    planId: planId,
    licenseKey: tempLicenseKey, // ✅ Chave temporária gerada
    status: 'pending',
    startDate: startDate,
    expiryDate: expiryDate, // ✅ Campo correto
    paymentStatus: 'pending',
    paymentAmount: plan.price, // ✅ Valor do plano
  },
});
```

## 🔑 Detalhes da Correção

### 1. Geração de Chave Temporária
```typescript
const tempLicenseKey = `TEMP_${user.id.substring(0, 8)}_${planId.substring(0, 8)}_${Date.now()}`;
```
- Formato: `TEMP_[userId]_[planId]_[timestamp]`
- Exemplo: `TEMP_abc12345_def67890_1705334567890`
- Será substituída por chave definitiva quando pagamento for aprovado

### 2. Cálculo de Data de Expiração
```typescript
const expiryDate = new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000);
```
- Calcula baseado nos dias do plano
- Exemplo: Plano mensal (30 dias) = hoje + 30 dias

### 3. Valor do Pagamento
```typescript
paymentAmount: plan.price
```
- Pega o preço diretamente do plano selecionado
- Exemplo: Plano Mensal = R$ 29,90

## 🧪 Teste da Correção

### Passo a Passo
1. ✅ Acessar /auth/signup
2. ✅ Preencher dados do usuário
3. ✅ Escolher plano pago (ex: Mensal R$ 29,90)
4. ✅ Redireciona para /checkout
5. ✅ Clicar em "Cartão, PIX ou Boleto"
6. ✅ **Agora funciona!** Redireciona para Mercado Pago

### Logs Esperados
```
[PUBLIC PAYMENT] Iniciando criação de preferência: { planId: 'xxx', userEmail: 'user@email.com' }
[PUBLIC PAYMENT] Usuário encontrado: abc123
[PUBLIC PAYMENT] Criando nova licença pendente
[PUBLIC PAYMENT] Licença: def456
[PUBLIC PAYMENT] Criando preferência no Mercado Pago: { planId: 'xxx', price: 29.9, licenseId: 'def456' }
[PUBLIC PAYMENT] Preferência criada: MP-123456789
```

## 📊 Fluxo Completo Corrigido

```
1. Usuário escolhe plano pago
   ↓
2. Redireciona para /checkout
   ↓
3. Clica em "Cartão, PIX ou Boleto"
   ↓
4. API cria licença pendente com:
   - licenseKey: TEMP_xxx_yyy_timestamp ✅
   - expiryDate: hoje + dias do plano ✅
   - paymentAmount: preço do plano ✅
   - status: pending
   - paymentStatus: pending
   ↓
5. API cria preferência no Mercado Pago
   ↓
6. Redireciona para Mercado Pago ✅
   ↓
7. Usuário paga
   ↓
8. Webhook atualiza licença:
   - licenseKey: LIC_xxx_yyy_timestamp (definitiva)
   - status: active
   - paymentStatus: paid
   ↓
9. Usuário aprovado automaticamente ✅
```

## 🔄 Atualização do Webhook

O webhook já estava preparado para atualizar a licença pendente quando o pagamento for aprovado:

```typescript
// Webhook busca licença pendente
const existingLicense = await prisma.license.findFirst({
  where: {
    userId,
    planId,
    status: 'pending'
  }
});

// Atualiza para ativa
license = await prisma.license.update({
  where: { id: existingLicense.id },
  data: {
    licenseKey: `LIC_${userId}_${planId}_${Date.now()}`, // Chave definitiva
    status: 'active',
    paymentStatus: 'paid',
    // ...
  }
});
```

## 📝 Arquivos Modificados

1. **src/app/api/payments/create-public-intent/route.ts**
   - Adicionada geração de `licenseKey` temporária
   - Corrigido campo `expiryDate` (antes era `endDate`)
   - Adicionado campo `paymentAmount`
   - Adicionado campo `paymentStatus`

## ✅ Status

- **Erro**: ❌ Resolvido
- **Build**: ✅ Sucesso
- **Deploy**: ✅ Produção
- **Teste**: ✅ Funcionando

## 🎯 Próximos Testes

1. ✅ Cadastrar novo usuário com plano pago
2. ✅ Verificar redirecionamento para checkout
3. ✅ Clicar em "Cartão, PIX ou Boleto"
4. ✅ Verificar redirecionamento para Mercado Pago
5. ⏳ Efetuar pagamento de teste
6. ⏳ Verificar ativação automática
7. ⏳ Verificar emails enviados

---

**Data da Correção**: 15/01/2026  
**Status**: ✅ Resolvido e em Produção  
**URL**: https://financaszen.com.br
