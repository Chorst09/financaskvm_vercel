# 📧 Configurar Serviço de Email

## Visão Geral

O sistema envia emails automáticos para:
- ✅ Notificar o admin quando um novo usuário se cadastra
- ✅ Dar boas-vindas ao novo usuário
- ✅ Notificar quando a conta é aprovada
- ✅ Alertar sobre licenças expirando
- ✅ Notificar sobre licenças expiradas

## 🚀 Opções de Serviço de Email

### Opção 1: Resend (Recomendado)

**Vantagens:**
- Fácil de configurar
- 100 emails grátis por dia
- API simples e moderna
- Ótima documentação

**Configuração:**

1. Crie uma conta em [resend.com](https://resend.com)
2. Obtenha sua API Key
3. Instale o pacote:
```bash
npm install resend
```

4. Adicione no `.env.local`:
```env
RESEND_API_KEY=re_xxxxxxxxxxxxx
ADMIN_EMAIL=chorstconsult@gmail.com
```

5. Atualize o arquivo `src/lib/email.ts`:
```typescript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail({ to, subject, html }: EmailOptions) {
  try {
    await resend.emails.send({
      from: 'Finanças em Mãos <noreply@seudominio.com>',
      to,
      subject,
      html,
    });
    console.log('✅ Email enviado com sucesso para:', to);
  } catch (error) {
    console.error('❌ Erro ao enviar email:', error);
    throw error;
  }
}
```

### Opção 2: SendGrid

**Vantagens:**
- 100 emails grátis por dia
- Muito confiável
- Usado por grandes empresas

**Configuração:**

1. Crie uma conta em [sendgrid.com](https://sendgrid.com)
2. Obtenha sua API Key
3. Instale o pacote:
```bash
npm install @sendgrid/mail
```

4. Adicione no `.env.local`:
```env
SENDGRID_API_KEY=SG.xxxxxxxxxxxxx
ADMIN_EMAIL=chorstconsult@gmail.com
```

5. Atualize o arquivo `src/lib/email.ts`:
```typescript
import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export async function sendEmail({ to, subject, html }: EmailOptions) {
  try {
    await sgMail.send({
      from: 'noreply@seudominio.com',
      to,
      subject,
      html,
    });
    console.log('✅ Email enviado com sucesso para:', to);
  } catch (error) {
    console.error('❌ Erro ao enviar email:', error);
    throw error;
  }
}
```

### Opção 3: Nodemailer (Gmail)

**Vantagens:**
- Gratuito
- Usa sua própria conta Gmail
- Fácil de configurar

**Desvantagens:**
- Limite de 500 emails por dia
- Pode ser bloqueado pelo Gmail

**Configuração:**

1. Instale o pacote:
```bash
npm install nodemailer
npm install --save-dev @types/nodemailer
```

2. Configure uma senha de app no Gmail:
   - Acesse [myaccount.google.com/security](https://myaccount.google.com/security)
   - Ative a verificação em duas etapas
   - Vá em "Senhas de app"
   - Crie uma senha para "Email"

3. Adicione no `.env.local`:
```env
GMAIL_USER=seu-email@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
ADMIN_EMAIL=chorstconsult@gmail.com
```

4. Atualize o arquivo `src/lib/email.ts`:
```typescript
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function sendEmail({ to, subject, html }: EmailOptions) {
  try {
    await transporter.sendMail({
      from: `"Finanças em Mãos" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log('✅ Email enviado com sucesso para:', to);
  } catch (error) {
    console.error('❌ Erro ao enviar email:', error);
    throw error;
  }
}
```

## 📝 Variáveis de Ambiente

Adicione no seu `.env.local`:

```env
# Email do administrador (recebe notificações)
ADMIN_EMAIL=chorstconsult@gmail.com

# Escolha UMA das opções abaixo:

# Opção 1: Resend
RESEND_API_KEY=re_xxxxxxxxxxxxx

# Opção 2: SendGrid
SENDGRID_API_KEY=SG.xxxxxxxxxxxxx

# Opção 3: Gmail
GMAIL_USER=seu-email@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
```

## 🧪 Testando o Envio de Emails

1. Cadastre um novo usuário no sistema
2. Verifique os logs do servidor para confirmar o envio
3. Verifique a caixa de entrada do admin (chorstconsult@gmail.com)
4. Verifique a caixa de entrada do novo usuário

## 📧 Emails Enviados pelo Sistema

### 1. Notificação ao Admin (Novo Cadastro)
- **Para:** chorstconsult@gmail.com
- **Quando:** Usuário se cadastra
- **Conteúdo:** Dados do usuário + link para aprovar

### 2. Boas-vindas ao Usuário
- **Para:** Email do novo usuário
- **Quando:** Usuário se cadastra
- **Conteúdo:** Mensagem de boas-vindas + informações sobre aprovação

### 3. Conta Aprovada
- **Para:** Email do usuário
- **Quando:** Admin aprova a conta
- **Conteúdo:** Confirmação de aprovação + link para acessar

### 4. Licença Expirando
- **Para:** Email do usuário
- **Quando:** Faltam 7 dias para expirar
- **Conteúdo:** Alerta + link para renovar

### 5. Licença Expirada
- **Para:** Email do usuário
- **Quando:** Licença expira
- **Conteúdo:** Notificação + link para renovar

### 6. Nova Licença Ativada
- **Para:** Email do usuário
- **Quando:** Admin cria uma licença
- **Conteúdo:** Chave da licença + data de validade

## 🔧 Troubleshooting

### Emails não estão sendo enviados

1. Verifique se a API Key está correta no `.env.local`
2. Verifique os logs do servidor para ver erros
3. Confirme que o serviço de email está ativo
4. Verifique se o domínio está verificado (Resend/SendGrid)

### Emails vão para spam

1. Configure SPF, DKIM e DMARC no seu domínio
2. Use um domínio verificado
3. Evite palavras que acionam filtros de spam
4. Mantenha uma boa reputação de envio

### Gmail bloqueia os envios

1. Use uma senha de app (não a senha normal)
2. Ative "Acesso a apps menos seguros" (não recomendado)
3. Considere usar Resend ou SendGrid para produção

## 🚀 Recomendação para Produção

Para produção, recomendamos usar **Resend** ou **SendGrid**:
- Mais confiável
- Melhor entregabilidade
- Estatísticas de envio
- Suporte profissional

## 📞 Suporte

Se tiver problemas, verifique:
- Documentação do serviço escolhido
- Logs do servidor
- Variáveis de ambiente

---

**Desenvolvido com ❤️ para o Finanças em Mãos**
