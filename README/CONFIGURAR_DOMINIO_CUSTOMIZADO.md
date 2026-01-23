# 🌐 Configurar Domínio Customizado - www.financaszen.com.br

**Data**: 23 de Janeiro de 2026  
**Domínio**: www.financaszen.com.br  
**Status**: Configuração necessária

---

## 🎯 OBJETIVO

Configurar `www.financaszen.com.br` como domínio principal do projeto no Vercel.

---

## 📋 PASSO A PASSO

### 1. Acessar Dashboard do Vercel

1. Acesse: https://vercel.com
2. Faça login com sua conta
3. Selecione o projeto **financas-neon**

### 2. Adicionar Domínio Customizado

1. No projeto, clique em **Settings** (Configurações)
2. No menu lateral, clique em **Domains** (Domínios)
3. Clique em **Add Domain** (Adicionar Domínio)
4. Digite: `www.financaszen.com.br`
5. Clique em **Add** (Adicionar)

### 3. Configurar DNS

O Vercel mostrará as configurações de DNS necessárias. Você precisa adicionar um registro CNAME no seu provedor de DNS:

#### Opção A: CNAME (Recomendado)
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
TTL: 3600 (ou automático)
```

#### Opção B: A Record (Alternativo)
```
Type: A
Name: www
Value: 76.76.21.21
TTL: 3600 (ou automático)
```

### 4. Adicionar Domínio Raiz (Opcional)

Se quiser que `financaszen.com.br` (sem www) também funcione:

1. Adicione outro domínio: `financaszen.com.br`
2. Configure o DNS:
```
Type: A
Name: @
Value: 76.76.21.21
TTL: 3600
```

### 5. Configurar Redirect

O arquivo `vercel.json` já está configurado para redirecionar `financaszen.com.br` → `www.financaszen.com.br`:

```json
{
  "redirects": [
    {
      "source": "/:path*",
      "has": [
        {
          "type": "host",
          "value": "financaszen.com.br"
        }
      ],
      "destination": "https://www.financaszen.com.br/:path*",
      "permanent": true
    }
  ]
}
```

---

## 🔧 CONFIGURAÇÃO NO PROVEDOR DE DNS

### Se usar Registro.br:

1. Acesse: https://registro.br
2. Faça login
3. Vá em **Meus Domínios**
4. Selecione `financaszen.com.br`
5. Clique em **Editar Zona**
6. Adicione os registros:

```
www.financaszen.com.br.  IN  CNAME  cname.vercel-dns.com.
financaszen.com.br.      IN  A      76.76.21.21
```

### Se usar Cloudflare:

1. Acesse: https://dash.cloudflare.com
2. Selecione o domínio `financaszen.com.br`
3. Vá em **DNS** → **Records**
4. Adicione:

```
Type: CNAME
Name: www
Target: cname.vercel-dns.com
Proxy status: DNS only (desabilitado)
```

```
Type: A
Name: @
IPv4 address: 76.76.21.21
Proxy status: DNS only (desabilitado)
```

### Se usar outro provedor:

Consulte a documentação do seu provedor sobre como adicionar registros CNAME e A.

---

## ⏱️ TEMPO DE PROPAGAÇÃO

- **Mínimo**: 5-10 minutos
- **Máximo**: 24-48 horas
- **Média**: 1-2 horas

Você pode verificar a propagação em: https://dnschecker.org

---

## ✅ VERIFICAÇÃO

### 1. Verificar DNS

```bash
# Verificar CNAME
dig www.financaszen.com.br CNAME

# Verificar A Record
dig financaszen.com.br A
```

### 2. Verificar no Navegador

1. Acesse: https://www.financaszen.com.br
2. Deve carregar o site normalmente
3. Verifique o certificado SSL (cadeado verde)

### 3. Verificar Redirect

1. Acesse: https://financaszen.com.br (sem www)
2. Deve redirecionar para: https://www.financaszen.com.br

---

## 🔒 CERTIFICADO SSL

O Vercel gera automaticamente um certificado SSL gratuito (Let's Encrypt) para seu domínio customizado. Isso pode levar alguns minutos após a configuração do DNS.

**Status do SSL**:
- ⏳ Pendente: DNS ainda não propagado
- ✅ Ativo: Certificado gerado com sucesso
- ❌ Erro: Verificar configuração do DNS

---

## 🚨 PROBLEMAS COMUNS

### Erro: "Domain is not configured"

**Solução**: Aguarde a propagação do DNS (até 48h)

### Erro: "Invalid Configuration"

**Solução**: 
1. Verifique se o CNAME aponta para `cname.vercel-dns.com`
2. Remova qualquer proxy (Cloudflare, etc)
3. Aguarde alguns minutos

### Erro: "SSL Certificate Error"

**Solução**:
1. Aguarde até 24h para geração do certificado
2. Verifique se o DNS está correto
3. Tente remover e adicionar o domínio novamente

### Site não carrega

**Solução**:
1. Limpe o cache do navegador
2. Tente em modo anônimo
3. Verifique o DNS com `dig` ou `nslookup`
4. Aguarde a propagação completa

---

## 📝 CHECKLIST

- [ ] Acessar Vercel Dashboard
- [ ] Adicionar domínio `www.financaszen.com.br`
- [ ] Adicionar domínio `financaszen.com.br` (opcional)
- [ ] Configurar CNAME no DNS
- [ ] Configurar A Record no DNS (se necessário)
- [ ] Aguardar propagação do DNS
- [ ] Verificar acesso via HTTPS
- [ ] Verificar certificado SSL
- [ ] Verificar redirect (sem www → com www)
- [ ] Testar em diferentes navegadores
- [ ] Limpar cookies antigos do domínio

---

## 🎯 RESULTADO ESPERADO

Após a configuração completa:

✅ `https://www.financaszen.com.br` → Site principal  
✅ `https://financaszen.com.br` → Redireciona para www  
✅ Certificado SSL válido  
✅ Todos os domínios Vercel continuam funcionando  

---

## 📞 SUPORTE

Se precisar de ajuda:

1. **Vercel Support**: https://vercel.com/support
2. **Documentação**: https://vercel.com/docs/concepts/projects/domains
3. **DNS Checker**: https://dnschecker.org

---

## 🔗 LINKS ÚTEIS

- Dashboard Vercel: https://vercel.com/chorstconsult-6872s-projects/financas-neon
- Configurações de Domínio: https://vercel.com/chorstconsult-6872s-projects/financas-neon/settings/domains
- Documentação Vercel: https://vercel.com/docs/concepts/projects/domains/add-a-domain

---

**Status**: ⏳ Aguardando configuração manual no Vercel Dashboard  
**Próximo passo**: Adicionar domínio no painel do Vercel
