# 🌐 Configurar DNS para financaszen.com.br

**Data**: 14/01/2026  
**Domínio**: financaszen.com.br  
**Status**: ⏳ Aguardando configuração DNS

## 📋 O Que Você Precisa Fazer

O domínio `financaszen.com.br` foi adicionado no Resend, mas ainda não está verificado. Você precisa adicionar os registros DNS no **Registro.br** (ou onde comprou o domínio).

## 🎯 Passo a Passo Completo

### Passo 1: Copiar Registros DNS do Resend

1. Acesse: https://resend.com/domains
2. Clique no domínio `financaszen.com.br`
3. Você verá 3 registros DNS para adicionar:

**DKIM (TXT)**:
```
Tipo: TXT
Nome: resend._domainkey
Conteúdo: p=NIGfMA0GCSqGSIb3DQEB... (copie o valor completo)
TTL: Auto
```

**SPF (TXT)**:
```
Tipo: TXT
Nome: @ (ou deixe em branco)
Conteúdo: v=spf1 include:_spf.resend.com ~all
TTL: Auto
```

**DMARC (TXT)**:
```
Tipo: TXT
Nome: _dmarc
Conteúdo: v=DMARC1; p=none
TTL: Auto
```

**FPS (MX)** - Opcional para receber emails:
```
Tipo: MX
Nome: send
Conteúdo: feedback-smtp.sa-east-...
Prioridade: 10
TTL: Auto
```

### Passo 2: Adicionar no Registro.br

#### 2.1 Acessar Painel

1. Acesse: https://registro.br
2. Faça login com sua conta
3. Vá em **"Meus Domínios"**
4. Clique em `financaszen.com.br`
5. Clique em **"Editar Zona DNS"** ou **"DNS"**

#### 2.2 Adicionar Registro DKIM

1. Clique em **"Adicionar Registro"** ou **"+"**
2. Preencha:
   - **Tipo**: TXT
   - **Nome/Host**: `resend._domainkey`
   - **Valor/Conteúdo**: Cole o valor do DKIM do Resend (começa com `p=NIGfMA0GCSqGSIb3DQEB...`)
   - **TTL**: 3600 (ou deixe padrão)
3. Clique em **"Salvar"** ou **"Adicionar"**

#### 2.3 Adicionar Registro SPF

1. Clique em **"Adicionar Registro"** ou **"+"**
2. Preencha:
   - **Tipo**: TXT
   - **Nome/Host**: `@` (ou deixe em branco)
   - **Valor/Conteúdo**: `v=spf1 include:_spf.resend.com ~all`
   - **TTL**: 3600 (ou deixe padrão)
3. Clique em **"Salvar"** ou **"Adicionar"**

#### 2.4 Adicionar Registro DMARC

1. Clique em **"Adicionar Registro"** ou **"+"**
2. Preencha:
   - **Tipo**: TXT
   - **Nome/Host**: `_dmarc`
   - **Valor/Conteúdo**: `v=DMARC1; p=none`
   - **TTL**: 3600 (ou deixe padrão)
3. Clique em **"Salvar"** ou **"Adicionar"**

#### 2.5 Adicionar Registro MX (Opcional)

Se quiser receber emails de feedback:

1. Clique em **"Adicionar Registro"** ou **"+"**
2. Preencha:
   - **Tipo**: MX
   - **Nome/Host**: `send`
   - **Valor/Conteúdo**: `feedback-smtp.sa-east-...` (copie do Resend)
   - **Prioridade**: 10
   - **TTL**: 3600 (ou deixe padrão)
3. Clique em **"Salvar"** ou **"Adicionar"**

### Passo 3: Aguardar Propagação

Após adicionar os registros:

1. **Tempo de propagação**: 5 minutos a 48 horas (geralmente 1-2 horas)
2. **Verificar no Resend**:
   - Volte em https://resend.com/domains
   - Clique em **"Verify"** no domínio
   - Se aparecer ✅ **"Verified"**, está pronto!
   - Se não, aguarde mais um pouco e tente novamente

### Passo 4: Testar

Quando o domínio estiver verificado (✅):

1. Acesse: https://financas-neon.vercel.app/settings/test-email
2. Digite um email diferente de `chorstconsult@gmail.com`
3. Clique em **"Enviar Email de Teste"**
4. Verifique se o email chegou

Se chegou, está funcionando! 🎉

## 🔍 Como Verificar se DNS Está Configurado

Você pode verificar se os registros DNS foram adicionados corretamente:

### Opção 1: Site Online

1. Acesse: https://mxtoolbox.com/SuperTool.aspx
2. Digite: `resend._domainkey.financaszen.com.br`
3. Selecione: **TXT Lookup**
4. Clique em **"TXT Lookup"**
5. Deve aparecer o valor do DKIM

### Opção 2: Terminal (Mac/Linux)

```bash
# Verificar DKIM
dig TXT resend._domainkey.financaszen.com.br

# Verificar SPF
dig TXT financaszen.com.br

# Verificar DMARC
dig TXT _dmarc.financaszen.com.br
```

Se aparecer os valores que você configurou, está correto!

## ❓ Problemas Comuns

### 1. "Registro já existe"

**Problema**: Já existe um registro TXT no domínio raiz (@)  
**Solução**: 
- Se for SPF antigo, substitua pelo novo
- Se for outro registro, adicione o SPF junto (separado por espaço)

### 2. "Valor muito longo"

**Problema**: O valor do DKIM é muito grande  
**Solução**: 
- Alguns provedores dividem automaticamente
- Se não, copie em partes (sem espaços)

### 3. "Não encontra o campo"

**Problema**: Interface do Registro.br é diferente  
**Solução**: 
- Procure por "Zona DNS", "DNS Manager" ou "Editar DNS"
- Se não encontrar, entre em contato com suporte do Registro.br

### 4. "Demora muito para verificar"

**Problema**: DNS ainda não propagou  
**Solução**: 
- Aguarde até 48h
- Verifique com as ferramentas acima se os registros estão visíveis
- Se estiverem visíveis mas Resend não verifica, entre em contato com suporte do Resend

## 📞 Precisa de Ajuda?

Se tiver dificuldade:

1. **Tire prints** da tela do Registro.br
2. **Me envie** para eu ver como está a interface
3. **Posso guiar** você passo a passo

Ou:

- **Suporte Registro.br**: https://registro.br/ajuda/
- **Suporte Resend**: https://resend.com/support

## ✅ Checklist

- [ ] Acessei o painel do Registro.br
- [ ] Encontrei a seção de DNS
- [ ] Adicionei registro DKIM (TXT)
- [ ] Adicionei registro SPF (TXT)
- [ ] Adicionei registro DMARC (TXT)
- [ ] Salvei as alterações
- [ ] Aguardei propagação (1-2h)
- [ ] Verifiquei no Resend (botão "Verify")
- [ ] Domínio aparece como ✅ Verified
- [ ] Testei envio de email
- [ ] Email chegou para outros destinatários

## 🎯 Resultado Esperado

Quando tudo estiver configurado:

- ✅ Domínio verificado no Resend
- ✅ Emails enviados de `noreply@financaszen.com.br`
- ✅ Emails chegam para todos os destinatários
- ✅ Não vai mais para spam
- ✅ Sistema de compartilhamento funciona 100%

---

**Importante**: Não há como "contornar" a verificação do domínio. É obrigatório para enviar emails para outros destinatários. Mas é rápido e fácil de fazer!

