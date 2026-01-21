# Problema com Domínio Customizado

## Status Atual

✅ **Aplicação funcionando**: https://financas-neon.vercel.app
❌ **Domínio customizado com erro**: https://www.financaszen.com.br

## Diagnóstico

O erro "Connection reset by peer" indica que há um problema na configuração do domínio customizado, não no código da aplicação.

### Possíveis Causas

1. **Certificado SSL expirado ou inválido**
2. **Configuração DNS incorreta**
3. **Domínio não verificado na Vercel**
4. **Propagação DNS ainda em andamento**

## Solução

### Passo 1: Verificar Domínio na Vercel

1. Acesse: https://vercel.com/chorstconsult-6872s-projects/financas-neon/settings/domains
2. Verifique se `www.financaszen.com.br` está listado
3. Verifique o status do domínio:
   - ✅ Verde: Configurado corretamente
   - ⚠️ Amarelo: Aguardando propagação DNS
   - ❌ Vermelho: Erro de configuração

### Passo 2: Verificar Configuração DNS

Acesse o painel do seu provedor de DNS (onde o domínio financaszen.com.br está registrado) e verifique:

**Para www.financaszen.com.br:**
```
Tipo: CNAME
Nome: www
Valor: cname.vercel-dns.com
```

**Para financaszen.com.br (raiz):**
```
Tipo: A
Nome: @
Valor: 76.76.21.21
```

### Passo 3: Adicionar/Reconfigurar Domínio

Se o domínio não estiver configurado ou estiver com erro:

1. Na Vercel, vá em Settings > Domains
2. Clique em "Add Domain"
3. Digite: `www.financaszen.com.br`
4. Siga as instruções para configurar os registros DNS
5. Aguarde a propagação (pode levar até 48 horas, mas geralmente é rápido)

### Passo 4: Verificar Certificado SSL

A Vercel gera automaticamente certificados SSL Let's Encrypt. Se houver problema:

1. Remova o domínio da Vercel
2. Aguarde 5 minutos
3. Adicione novamente
4. Isso forçará a geração de um novo certificado

## Verificação

Após fazer as alterações, você pode verificar:

### 1. Verificar DNS
```bash
nslookup www.financaszen.com.br
```

Deve retornar algo como:
```
www.financaszen.com.br  canonical name = cname.vercel-dns.com
```

### 2. Verificar SSL
```bash
curl -I https://www.financaszen.com.br
```

Deve retornar HTTP 200 sem erros de SSL.

### 3. Verificar no Navegador
Acesse https://www.financaszen.com.br e verifique se:
- Não há aviso de certificado inválido
- A página carrega normalmente
- O cadeado verde aparece na barra de endereço

## Alternativa Temporária

Enquanto o domínio customizado não funciona, você pode usar:

**URL da Vercel**: https://financas-neon.vercel.app

Esta URL sempre funcionará e tem o mesmo conteúdo.

## Comandos Úteis para Diagnóstico

```bash
# Verificar DNS
dig www.financaszen.com.br

# Verificar SSL
openssl s_client -connect www.financaszen.com.br:443 -servername www.financaszen.com.br

# Verificar propagação DNS global
# Acesse: https://www.whatsmydns.net/#CNAME/www.financaszen.com.br
```

## Suporte

Se o problema persistir após seguir todos os passos:

1. **Vercel Support**: https://vercel.com/support
2. **Provedor de DNS**: Entre em contato com o suporte do provedor onde o domínio está registrado
3. **Documentação Vercel**: https://vercel.com/docs/concepts/projects/domains

## Notas Importantes

- A aplicação está funcionando perfeitamente no domínio da Vercel
- O problema é exclusivamente de configuração de domínio/DNS
- Não há nenhum erro no código ou na aplicação
- O deploy foi bem-sucedido
