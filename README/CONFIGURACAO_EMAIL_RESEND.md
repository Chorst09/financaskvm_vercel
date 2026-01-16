# Configuração de Emails com Resend

**Data**: 14/01/2026  
**Status**: ✅ Implementado

## Visão Geral

O sistema de compartilhamento de acesso agora envia emails automáticos usando o serviço **Resend**. Os emails são enviados em 3 situações:

1. **Convite enviado** - Quando você convida alguém
2. **Convite aceito** - Quando a pessoa aceita o convite
3. **Acesso revogado** - Quando você revoga um acesso

## Como Configurar

### 1. Criar Conta no Resend

1. Acesse: https://resend.com
2. Clique em "Sign Up" (Cadastrar)
3. Use seu email do Google para facilitar
4. Confirme seu email

### 2. Obter API Key

1. Faça login no Resend
2. Vá em **API Keys** no menu lateral
3. Clique em **Create API Key**
4. Dê um nome: "Finanças Zen - Produção"
5. Copie a chave (começa com `re_...`)

### 3. Configurar no Projeto

#### Desenvolvimento Local (.env.local)

Adicione no arquivo `.env.local`:

```env
RESEND_API_KEY=re_sua_chave_aqui
```

#### Produção (Vercel)

1. Acesse: https://vercel.com/chorstconsult-6872s-projects/financas-neon
2. Vá em **Settings** → **Environment Variables**
3. Adicione nova variável:
   - **Name**: `RESEND_API_KEY`
   - **Value**: `re_sua_chave_aqui`
   - **Environment**: Production, Preview, Development
4. Clique em **Save**
5. Faça um novo deploy para aplicar

### 4. Verificar Domínio (Opcional mas Recomendado)

Por padrão, os emails são enviados de `onboarding@resend.dev`. Para usar seu próprio domínio:

1. No Resend, vá em **Domains**
2. Clique em **Add Domain**
3. Digite seu domínio: `financaszen.com.br`
4. Siga as instruções para adicionar registros DNS
5. Aguarde verificação (pode levar até 48h)
6. Após verificado, atualize o código em `src/lib/email.ts`:

```typescript
from: 'Finanças Zen <noreply@financaszen.com.br>',
```

## Emails Implementados

### 1. Email de Convite

**Enviado para**: Pessoa convidada  
**Quando**: Ao enviar um convite  
**Conteúdo**:
- Nome de quem convidou
- Nível de permissão (Visualizador/Editor/Admin)
- Lista de permissões incluídas
- Botão para aceitar convite
- Aviso de expiração (7 dias)

**Exemplo**:
```
Assunto: João Silva convidou você para acessar suas finanças no Finanças Zen

Olá!

João Silva (joao@example.com) convidou você para acessar e gerenciar 
as finanças dele(a) no Finanças Zen.

Nível de Acesso: Editor

[Botão: Aceitar Convite]

⏰ Atenção: Este convite expira em 7 dias.
```

### 2. Email de Aceitação

**Enviado para**: Proprietário (quem enviou o convite)  
**Quando**: Quando o convite é aceito  
**Conteúdo**:
- Nome de quem aceitou
- Email de quem aceitou
- Nível de permissão concedido
- Link para gerenciar acessos

**Exemplo**:
```
Assunto: Maria Silva aceitou seu convite no Finanças Zen

Olá João Silva,

🎉 Ótimas notícias!
Maria Silva aceitou seu convite!

Maria Silva (maria@example.com) agora tem acesso Editor às suas 
finanças no Finanças Zen.

[Botão: Gerenciar Acessos]
```

### 3. Email de Revogação

**Enviado para**: Pessoa que perdeu o acesso  
**Quando**: Quando o acesso é revogado  
**Conteúdo**:
- Nome do proprietário
- Informação sobre perda de acesso
- Lista do que não pode mais fazer

**Exemplo**:
```
Assunto: Seu acesso às finanças de João Silva foi revogado

Olá Maria Silva,

🔒 Seu acesso foi revogado

João Silva revogou seu acesso às finanças dele(a) no Finanças Zen.

A partir de agora, você não poderá mais:
- Visualizar as transações de João Silva
- Acessar os relatórios financeiros
- Editar ou criar dados
```

## Comportamento Sem Configuração

Se a `RESEND_API_KEY` não estiver configurada:

- ✅ O sistema continua funcionando normalmente
- ⚠️ Emails não são enviados
- 📝 Mensagens são logadas no console:
  ```
  ⚠️ RESEND_API_KEY não configurada. Email não enviado
  📧 Configure a variável RESEND_API_KEY no .env.local para enviar emails reais
  ```

## Limites do Plano Gratuito

O Resend oferece um plano gratuito generoso:

- ✅ **100 emails/dia**
- ✅ **3.000 emails/mês**
- ✅ Domínio verificado incluído
- ✅ API completa
- ✅ Sem cartão de crédito necessário

Para a maioria dos usuários, isso é mais que suficiente!

## Planos Pagos (Se Necessário)

Se precisar enviar mais emails:

| Plano | Emails/Mês | Preço |
|-------|------------|-------|
| Free | 3.000 | $0 |
| Pro | 50.000 | $20/mês |
| Business | 100.000 | $80/mês |

## Monitoramento

### Ver Emails Enviados

1. Acesse o dashboard do Resend
2. Vá em **Emails** no menu lateral
3. Veja todos os emails enviados com:
   - Status (Enviado/Entregue/Aberto/Clicado)
   - Data e hora
   - Destinatário
   - Assunto

### Logs no Sistema

Todos os envios são logados no console:

```
✅ Email de convite enviado para maria@example.com (Editor)
✅ Email de aceitação enviado para joao@example.com
✅ Email de revogação enviado para maria@example.com
```

## Troubleshooting

### Email não está sendo enviado

1. **Verificar API Key**:
   ```bash
   # No terminal
   echo $RESEND_API_KEY
   ```
   Deve mostrar algo como `re_...`

2. **Verificar logs**:
   - Desenvolvimento: Console do terminal
   - Produção: Vercel → Logs

3. **Testar API Key**:
   ```bash
   curl -X POST https://api.resend.com/emails \
     -H "Authorization: Bearer re_sua_chave" \
     -H "Content-Type: application/json" \
     -d '{
       "from": "onboarding@resend.dev",
       "to": "seu@email.com",
       "subject": "Teste",
       "html": "<p>Teste</p>"
     }'
   ```

### Email vai para spam

1. **Verificar domínio**: Use domínio verificado
2. **SPF/DKIM**: Resend configura automaticamente
3. **Conteúdo**: Evite palavras como "grátis", "ganhe"
4. **Remetente**: Use email profissional

### Erro "Invalid API Key"

1. Copie a chave novamente do Resend
2. Certifique-se de não ter espaços extras
3. Verifique se está no formato `re_...`
4. Recrie a chave se necessário

## Próximos Passos

### Melhorias Futuras

1. **Templates Personalizados**:
   - Logo da empresa
   - Cores personalizadas
   - Assinatura customizada

2. **Notificações Adicionais**:
   - Email quando alguém adiciona transação
   - Resumo semanal de atividades
   - Alertas de gastos altos

3. **Preferências de Email**:
   - Usuário escolhe quais emails receber
   - Frequência de notificações
   - Formato (HTML/Texto)

## Conclusão

O sistema de emails está totalmente implementado e pronto para uso. Basta configurar a `RESEND_API_KEY` para começar a enviar emails automáticos!

**Custo**: $0 (plano gratuito)  
**Tempo de configuração**: 5 minutos  
**Emails/mês**: 3.000 (suficiente para maioria dos casos)

---

**Links Úteis**:
- Resend: https://resend.com
- Documentação: https://resend.com/docs
- Dashboard: https://resend.com/emails
- Status: https://status.resend.com
