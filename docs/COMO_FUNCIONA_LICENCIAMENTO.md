# 🔑 Como Funciona o Sistema de Licenciamento

## 📋 Visão Geral

O sistema de licenciamento funciona em **3 etapas principais**:

1. **Usuário se registra** → Fica com status "pending" + Trial de 7 dias
2. **Admin aprova** → Usuário pode usar o sistema por 7 dias (trial)
3. **Admin cria licença** → Usuário tem acesso pelo período escolhido

---

## 🔄 Fluxo Completo Detalhado

### ETAPA 1: Registro do Usuário

```
┌─────────────────────────────────────────────────────────────┐
│ USUÁRIO ACESSA: /auth/signup                                │
│                                                             │
│ Preenche:                                                   │
│ - Nome: João Silva                                          │
│ - Email: joao@exemplo.com                                   │
│ - Senha: ********                                           │
│                                                             │
│ Clica em "Criar Conta"                                      │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ SISTEMA CRIA USUÁRIO NO BANCO                               │
│                                                             │
│ Dados salvos:                                               │
│ - status: "pending"                                         │
│ - licenseStatus: "trial"                                    │
│ - trialEndsAt: hoje + 7 dias                                │
│ - role: "user"                                              │
│                                                             │
│ ✅ Email de boas-vindas enviado                             │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ USUÁRIO É REDIRECIONADO PARA: /pending-approval             │
│                                                             │
│ Mensagem exibida:                                           │
│ "Sua conta está aguardando aprovação do administrador"     │
│ "Você receberá um email quando for aprovado"               │
└─────────────────────────────────────────────────────────────┘
```

---

### ETAPA 2: Aprovação pelo Admin

```
┌─────────────────────────────────────────────────────────────┐
│ ADMIN ACESSA: /admin/users                                  │
│                                                             │
│ Vê lista de usuários:                                       │
│ ┌───────────────────────────────────────────────────────┐  │
│ │ Nome          │ Email              │ Status    │ Ações││  │
│ ├───────────────────────────────────────────────────────┤  │
│ │ João Silva    │ joao@exemplo.com   │ Pendente  │[Aprovar]│
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ Admin clica em "Aprovar"                                    │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ SISTEMA ATUALIZA USUÁRIO                                    │
│                                                             │
│ Dados atualizados:                                          │
│ - status: "active"                                          │
│ - trialEndsAt: hoje + 7 dias (se ainda não tinha)          │
│                                                             │
│ ✅ Email de aprovação enviado                               │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ USUÁRIO PODE ACESSAR O SISTEMA                              │
│                                                             │
│ Trial ativo por 7 dias:                                     │
│ - Acesso completo ao sistema                                │
│ - Todas as funcionalidades disponíveis                      │
│ - Contador de dias restantes visível                        │
└─────────────────────────────────────────────────────────────┘
```

---

### ETAPA 3: Criação de Licença (Após Pagamento)

```
┌─────────────────────────────────────────────────────────────┐
│ CLIENTE ESCOLHE PLANO                                       │
│                                                             │
│ Opções disponíveis:                                         │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ □ 30 Dias    - R$ 29,90                             │    │
│ │ ☑ 12 Meses   - R$ 299,90  ⭐ Mais Popular           │    │
│ │ □ 24 Meses   - R$ 499,90  💰 20% OFF                │    │
│ │ □ 36 Meses   - R$ 699,90  💰 30% OFF                │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│ Cliente entra em contato: "Quero o plano de 12 meses"      │
│ Cliente faz pagamento: PIX, transferência, etc              │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ ADMIN ACESSA: /admin/users                                  │
│                                                             │
│ Encontra o usuário "João Silva"                             │
│ Clica no botão "Licença" ao lado do nome                    │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ MODAL DE CRIAÇÃO DE LICENÇA ABRE                            │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐    │
│ │ Criar Licença para João Silva                       │    │
│ │                                                      │    │
│ │ Plano: [12 Meses (Anual) - R$ 299,90 ▼]            │    │
│ │                                                      │    │
│ │ Valor Pago (R$): [299.90]                           │    │
│ │                                                      │    │
│ │ Observações:                                         │    │
│ │ ┌────────────────────────────────────────────────┐  │    │
│ │ │ Pagamento via PIX em 28/11/2024                │  │    │
│ │ │ Comprovante recebido por email                 │  │    │
│ │ └────────────────────────────────────────────────┘  │    │
│ │                                                      │    │
│ │              [Criar Licença]                         │    │
│ └─────────────────────────────────────────────────────┘    │
│                                                             │
│ Admin clica em "Criar Licença"                              │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ SISTEMA GERA LICENÇA AUTOMATICAMENTE                        │
│                                                             │
│ 1. Gera chave única:                                        │
│    licenseKey = "FZ-A1B2-C3D4-E5F6"                        │
│                                                             │
│ 2. Calcula datas:                                           │
│    startDate = hoje (28/11/2024)                           │
│    expiryDate = hoje + 365 dias (28/11/2025)               │
│                                                             │
│ 3. Salva no banco:                                          │
│    - userId: id do João                                     │
│    - planId: id do plano 12 meses                          │
│    - licenseKey: "FZ-A1B2-C3D4-E5F6"                       │
│    - startDate: 28/11/2024                                  │
│    - expiryDate: 28/11/2025                                 │
│    - paymentAmount: 299.90                                  │
│    - paymentStatus: "paid"                                  │
│    - status: "active"                                       │
│                                                             │
│ 4. Atualiza usuário:                                        │
│    - licenseStatus: "active"                                │
│    - licenseExpiry: 28/11/2025                              │
│    - status: "active"                                       │
│                                                             │
│ 5. Envia email com:                                         │
│    - Chave da licença                                       │
│    - Data de expiração                                      │
│    - Detalhes do plano                                      │
│                                                             │
│ ✅ Licença criada com sucesso!                              │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ USUÁRIO TEM ACESSO COMPLETO                                 │
│                                                             │
│ - Pode acessar todas as funcionalidades                     │
│ - Licença válida até 28/11/2025                            │
│ - Chave visível no perfil                                   │
│ - Contador de dias restantes                                │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔧 Como a Licença é Gerada?

### NÃO precisa de API externa! Tudo é automático:

```typescript
// O sistema gera automaticamente quando você cria a licença

function generateLicenseKey(): string {
  const prefix = 'FZ'; // Finanças Zen
  const random = randomBytes(8).toString('hex').toUpperCase();
  return `${prefix}-${random.slice(0, 4)}-${random.slice(4, 8)}-${random.slice(8, 12)}`;
}

// Exemplo de chaves geradas:
// FZ-A1B2-C3D4-E5F6
// FZ-X9Y8-Z7W6-V5U4
// FZ-M3N2-O1P0-Q9R8
```

### O que acontece automaticamente:

1. ✅ **Chave única gerada** (formato: FZ-XXXX-XXXX-XXXX)
2. ✅ **Data de início** = hoje
3. ✅ **Data de expiração** = hoje + dias do plano
4. ✅ **Status atualizado** para "active"
5. ✅ **Email enviado** com confirmação
6. ✅ **Usuário aprovado** automaticamente

---

## 📊 Exemplo Prático Completo

### Cenário: Cliente quer plano de 12 meses

**1. Cliente se registra**
```
Nome: Maria Santos
Email: maria@exemplo.com
Senha: ********
```

**2. Admin aprova**
```
Admin acessa: /admin/users
Clica em "Aprovar" para Maria Santos
Maria recebe email: "Sua conta foi aprovada!"
Maria tem 7 dias de trial
```

**3. Maria usa o trial por 5 dias**
```
Maria acessa o sistema normalmente
Vê contador: "2 dias restantes de trial"
Decide comprar o plano de 12 meses
```

**4. Maria entra em contato**
```
Email: "Olá, quero comprar o plano de 12 meses"
Admin responde: "Ok! Faça o PIX de R$ 299,90 para..."
Maria faz o pagamento
Maria envia comprovante
```

**5. Admin cria a licença**
```
Admin acessa: /admin/users
Encontra "Maria Santos"
Clica em "Licença"
Seleciona: "12 Meses (Anual) - R$ 299,90"
Valor: R$ 299,90
Observações: "PIX recebido em 28/11/2024"
Clica em "Criar Licença"
```

**6. Sistema processa**
```
✅ Chave gerada: FZ-M4R1-A2S3-T4O5
✅ Início: 28/11/2024
✅ Expira: 28/11/2025
✅ Status: active
✅ Email enviado para maria@exemplo.com
```

**7. Maria recebe email**
```
Assunto: 🎉 Sua licença foi ativada!

Olá Maria Santos,

Sua licença foi ativada com sucesso!

Chave da Licença: FZ-M4R1-A2S3-T4O5
Válida até: 28/11/2025

Aproveite!
```

**8. Maria acessa o sistema**
```
Maria faz login
Vê no perfil: "Licença Ativa - 365 dias restantes"
Tem acesso completo por 1 ano
```

---

## 🎯 Resumo: O que você precisa fazer

### Como Admin, você só precisa:

1. ✅ **Aprovar o usuário** (1 clique)
2. ✅ **Receber o pagamento** (PIX, transferência, etc)
3. ✅ **Criar a licença** (preencher formulário simples)

### O sistema faz automaticamente:

- ✅ Gera chave única
- ✅ Calcula datas
- ✅ Atualiza status
- ✅ Envia emails
- ✅ Controla acesso
- ✅ Verifica expiração
- ✅ Envia lembretes

---

## 💡 Dicas Importantes

### Para Trial (7 dias)
- ✅ Ativado automaticamente ao aprovar
- ✅ Não precisa criar licença
- ✅ Usuário tem acesso completo
- ✅ Após 7 dias, expira automaticamente

### Para Licença Paga
- ✅ Só crie após receber o pagamento
- ✅ Escolha o plano correto
- ✅ Confirme o valor pago
- ✅ Adicione observações (comprovante, data, etc)

### Renovação
- ✅ Sistema envia email 30 dias antes
- ✅ Sistema envia email 7 dias antes
- ✅ Quando expirar, usuário perde acesso
- ✅ Crie nova licença para renovar

---

## 🔄 Automação Futura (Opcional)

Quando integrar com gateway de pagamento:

```
Cliente escolhe plano
    ↓
Cliente paga online
    ↓
Gateway confirma pagamento
    ↓
Sistema cria licença AUTOMATICAMENTE
    ↓
Cliente recebe email
    ↓
Cliente acessa o sistema
```

**Sem intervenção manual!** 🚀

---

## 📞 Perguntas Frequentes

**P: Preciso de alguma API externa para gerar licenças?**
R: Não! O sistema gera tudo automaticamente.

**P: Como sei se a licença foi criada?**
R: Você vê na lista de licenças em `/admin/licenses`

**P: Posso criar várias licenças para o mesmo usuário?**
R: Sim! O histórico fica salvo.

**P: O que acontece quando a licença expira?**
R: Usuário perde acesso e é redirecionado para renovação.

**P: Posso mudar a data de expiração?**
R: Sim, via Prisma Studio ou criando nova licença.

**P: Como cancelo uma licença?**
R: Suspenda o usuário em `/admin/users`

---

## ✅ Checklist de Uso

- [ ] Usuário se registrou
- [ ] Admin aprovou o usuário
- [ ] Usuário testou no trial (7 dias)
- [ ] Usuário decidiu comprar
- [ ] Cliente fez o pagamento
- [ ] Admin recebeu comprovante
- [ ] Admin criou a licença
- [ ] Sistema gerou chave
- [ ] Email foi enviado
- [ ] Usuário acessou o sistema

---

**Pronto! Sistema 100% automático e fácil de usar!** 🎉
