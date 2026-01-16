# 🌐 Configurar DNS no KingHost para financaszen.com.br

**Data**: 14/01/2026  
**Domínio**: financaszen.com.br  
**Provedor**: KingHost  
**Status**: ⏳ Aguardando configuração DNS

## 🎯 Passo a Passo KingHost

### Passo 1: Acessar Painel KingHost

1. Acesse: https://painel.kinghost.com.br
2. Faça login com seu usuário e senha
3. No menu lateral, clique em **"Domínios"**
4. Clique no domínio `financaszen.com.br`
5. Clique em **"Gerenciar DNS"** ou **"Editor de Zona DNS"**

### Passo 2: Copiar Valores do Resend

Antes de adicionar, copie os valores do Resend:

1. Acesse: https://resend.com/domains
2. Clique em `financaszen.com.br`
3. Você verá os registros DNS

**Anote estes valores:**

**DKIM**:
- Nome: `resend._domainkey`
- Valor: `p=NIGfMA0GCSqGSIb3DQEB...` (valor longo)

**SPF**:
- Nome: `@` (ou deixe vazio)
- Valor: `v=spf1 include:_spf.resend.com ~all`

**DMARC**:
- Nome: `_dmarc`
- Valor: `v=DMARC1; p=none`

### Passo 3: Adicionar Registros no KingHost

#### 3.1 Adicionar DKIM

1. No Editor de Zona DNS, clique em **"Adicionar Registro"** ou **"Nova Entrada"**
2. Preencha:
   ```
   Tipo: TXT
   Nome: resend._domainkey
   Conteúdo/Valor: p=NIGfMA0GCSqGSIb3DQEB... (cole o valor completo do Resend)
   TTL: 3600 (ou deixe padrão)
   ```
3. Clique em **"Adicionar"** ou **"Salvar"**

#### 3.2 Adicionar SPF

1. Clique em **"Adicionar Registro"** ou **"Nova Entrada"**
2. Preencha:
   ```
   Tipo: TXT
   Nome: @ (ou deixe vazio/em branco)
   Conteúdo/Valor: v=spf1 include:_spf.resend.com ~all
   TTL: 3600 (ou deixe padrão)
   ```
3. Clique em **"Adicionar"** ou **"Salvar"**

**⚠️ IMPORTANTE**: Se já existir um registro SPF (TXT no @), você precisa **editar** em vez de adicionar:
- Clique no ícone de editar (lápis) no registro existente
- Adicione `include:_spf.resend.com` antes do `~all`
- Exemplo: `v=spf1 include:_spf.kinghost.com.br include:_spf.resend.com ~all`

#### 3.3 Adicionar DMARC

1. Clique em **"Adicionar Registro"** ou **"Nova Entrada"**
2. Preencha:
   ```
   Tipo: TXT
   Nome: _dmarc
   Conteúdo/Valor: v=DMARC1; p=none
   TTL: 3600 (ou deixe padrão)
   ```
3. Clique em **"Adicionar"** ou **"Salvar"**

#### 3.4 Adicionar MX (Opcional)

Se o Resend mostrar um registro MX:

1. Clique em **"Adicionar Registro"** ou **"Nova Entrada"**
2. Preencha:
   ```
   Tipo: MX
   Nome: send
   Conteúdo/Valor: feedback-smtp.sa-east-... (copie do Resend)
   Prioridade: 10
   TTL: 3600 (ou deixe padrão)
   ```
3. Clique em **"Adicionar"** ou **"Salvar"**

### Passo 4: Salvar e Aguardar

1. Certifique-se de que todos os registros foram salvos
2. Clique em **"Salvar Alterações"** ou **"Aplicar"** (se houver botão final)
3. **Aguarde propagação**: 5 minutos a 2 horas (KingHost é rápido, geralmente 15-30 min)

### Passo 5: Verificar no Resend

1. Aguarde pelo menos 15-30 minutos
2. Acesse: https://resend.com/domains
3. Clique em `financaszen.com.br`
4. Clique no botão **"Verify"** ou **"Verificar"**
5. Se aparecer ✅ **"Verified"**, está pronto!
6. Se não, aguarde mais um pouco e tente novamente

### Passo 6: Testar Email

Quando o domínio estiver verificado (✅):

1. Acesse: https://financas-neon.vercel.app/settings/test-email
2. Digite um email diferente de `chorstconsult@gmail.com`
3. Clique em **"Enviar Email de Teste"**
4. Verifique se o email chegou

Se chegou, está funcionando! 🎉

## 📸 Como Fica no KingHost

O Editor de Zona DNS do KingHost geralmente mostra assim:

```
Tipo    Nome                    Conteúdo                                TTL
TXT     resend._domainkey       p=NIGfMA0GCSqGSIb3DQEB...              3600
TXT     @                       v=spf1 include:_spf.resend.com ~all    3600
TXT     _dmarc                  v=DMARC1; p=none                       3600
MX      send                    feedback-smtp.sa-east-...              3600
```

## 🔍 Verificar se DNS Está Configurado

### Opção 1: Site Online

1. Acesse: https://mxtoolbox.com/SuperTool.aspx
2. Digite: `resend._domainkey.financaszen.com.br`
3. Selecione: **TXT Lookup**
4. Clique em **"TXT Lookup"**
5. Deve aparecer o valor do DKIM

### Opção 2: Terminal (Mac)

```bash
# Verificar DKIM
dig TXT resend._domainkey.financaszen.com.br

# Verificar SPF
dig TXT financaszen.com.br

# Verificar DMARC
dig TXT _dmarc.financaszen.com.br
```

Se aparecer os valores que você configurou, está correto!

## ❓ Problemas Comuns no KingHost

### 1. "Já existe um registro TXT no @"

**Problema**: Já existe um SPF configurado  
**Solução**: 
- Clique em **"Editar"** (ícone de lápis) no registro existente
- Adicione `include:_spf.resend.com` antes do `~all`
- Exemplo final: `v=spf1 include:_spf.kinghost.com.br include:_spf.resend.com ~all`

### 2. "Valor muito longo para DKIM"

**Problema**: O valor do DKIM é muito grande  
**Solução**: 
- KingHost aceita valores longos
- Cole o valor completo sem espaços
- Se der erro, entre em contato com suporte KingHost

### 3. "Não encontro o Editor de Zona DNS"

**Problema**: Interface diferente  
**Solução**: 
- Procure por: "DNS", "Zona DNS", "Gerenciar DNS"
- Ou acesse direto: https://painel.kinghost.com.br/dominios.php
- Se não encontrar, abra chamado no suporte

### 4. "Demora para verificar"

**Problema**: DNS ainda não propagou  
**Solução**: 
- KingHost é rápido, geralmente 15-30 minutos
- Aguarde até 2 horas no máximo
- Verifique com mxtoolbox.com se os registros estão visíveis
- Se estiverem visíveis mas Resend não verifica, tente clicar em "Verify" novamente

## 📞 Suporte KingHost

Se tiver dificuldade:

- **Chat**: Disponível no painel
- **Telefone**: 0800 000 7464
- **Email**: suporte@kinghost.com.br
- **Chamado**: Abra pelo painel

Você pode pedir para eles adicionarem os registros DNS para você. Basta enviar:

```
Olá, preciso adicionar os seguintes registros DNS no domínio financaszen.com.br:

1. Registro TXT:
   Nome: resend._domainkey
   Valor: p=NIGfMA0GCSqGSIb3DQEB... (cole o valor completo)

2. Registro TXT:
   Nome: @ (ou raiz do domínio)
   Valor: v=spf1 include:_spf.resend.com ~all
   (Se já existir SPF, adicionar include:_spf.resend.com)

3. Registro TXT:
   Nome: _dmarc
   Valor: v=DMARC1; p=none

Obrigado!
```

## ✅ Checklist

- [ ] Acessei o painel KingHost
- [ ] Encontrei o Editor de Zona DNS
- [ ] Copiei os valores do Resend
- [ ] Adicionei registro DKIM (TXT)
- [ ] Adicionei/editei registro SPF (TXT)
- [ ] Adicionei registro DMARC (TXT)
- [ ] Salvei as alterações
- [ ] Aguardei propagação (15-30 min)
- [ ] Verifiquei no Resend (botão "Verify")
- [ ] Domínio aparece como ✅ Verified
- [ ] Testei envio de email
- [ ] Email chegou para outros destinatários

## 🎯 Tempo Estimado

- **Adicionar registros**: 5-10 minutos
- **Propagação DNS**: 15-30 minutos (KingHost é rápido!)
- **Verificação no Resend**: Instantâneo
- **Total**: ~30-40 minutos

## 🎉 Resultado Final

Quando tudo estiver configurado:

- ✅ Domínio verificado no Resend
- ✅ Emails enviados de `noreply@financaszen.com.br`
- ✅ Emails chegam para todos os destinatários
- ✅ Não vai mais para spam
- ✅ Sistema de compartilhamento funciona 100%
- ✅ Mais profissional e confiável

---

**Dica**: KingHost tem suporte muito bom. Se tiver qualquer dúvida, abra um chat com eles que ajudam rapidinho!

