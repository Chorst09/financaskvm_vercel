# 🔧 Correção: Email de Reset de Senha em Produção

## 🔍 Problema Identificado

O email de reset de senha não está sendo enviado em **produção**, mas funciona perfeitamente em **desenvolvimento**.

## ✅ Testes Realizados

### 🏠 Ambiente Local (Desenvolvimento)
- ✅ API key do Resend: Funcionando
- ✅ API de forgot-password: Funcionando
- ✅ Geração de token: Funcionando
- ✅ Envio de email: Funcionando
- ✅ Template de email: Funcionando

### 🌐 Ambiente de Produção
- ✅ API key do Resend: Funcionando (testada diretamente)
- ❓ Configuração no Vercel: **PRECISA VERIFICAR**
- ❓ Variáveis de ambiente: **PRECISA VERIFICAR**

## 🔧 Soluções para Aplicar

### 1. Verificar Variáveis de Ambiente no Vercel

Acesse o painel do Vercel e verifique se estas variáveis estão configuradas:

```env
RESEND_API_KEY=re_QVnNPw2W_9GaCgRbtaFV6x94ErTruAup2
NEXTAUTH_URL=https://www.financaszen.com.br
RESEND_FROM_EMAIL=Finanças Zen <onboarding@resend.dev>
```

### 2. Verificar Logs de Produção

No painel do Vercel, verifique os logs da função `/api/auth/forgot-password` para ver se há erros.

### 3. Testar API de Produção Diretamente

Faça uma requisição POST para:
```
https://www.financaszen.com.br/api/auth/forgot-password
```

Com o body:
```json
{
  "email": "gabrielchorst@gmail.com"
}
```

### 4. Verificar Configuração do Domínio no Resend

No painel do Resend, verifique se:
- O domínio está verificado
- A API key tem permissões corretas
- Não há limites de quota excedidos

## 🧪 Script de Teste para Produção

Execute este comando para testar a API de produção:

```bash
curl -X POST https://www.financaszen.com.br/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"gabrielchorst@gmail.com"}'
```

## 📋 Checklist de Verificação

- [ ] Variáveis de ambiente configuradas no Vercel
- [ ] API key do Resend válida e ativa
- [ ] Domínio verificado no Resend
- [ ] Logs de produção verificados
- [ ] Teste da API de produção realizado
- [ ] Quota do Resend não excedida

## 🔄 Passos para Correção

### Passo 1: Verificar Vercel
1. Acesse o painel do Vercel
2. Vá em Settings > Environment Variables
3. Verifique se `RESEND_API_KEY` está configurada
4. Se não estiver, adicione: `re_QVnNPw2W_9GaCgRbtaFV6x94ErTruAup2`

### Passo 2: Verificar Resend
1. Acesse https://resend.com
2. Verifique se a API key está ativa
3. Verifique a quota disponível
4. Verifique se o domínio está verificado

### Passo 3: Testar
1. Faça um deploy no Vercel
2. Teste a funcionalidade de reset de senha
3. Verifique os logs de produção

## 🚨 Possíveis Causas

1. **API key não configurada no Vercel**
2. **API key expirada ou inválida**
3. **Quota do Resend excedida**
4. **Domínio não verificado no Resend**
5. **Erro na função serverless do Vercel**

## 📧 Configuração Recomendada

Para produção, recomendamos:

1. **Domínio próprio verificado** no Resend
2. **FROM email personalizado**: `noreply@financaszen.com.br`
3. **Monitoramento de quota** ativo
4. **Logs de email** habilitados

## 🎯 Resultado Esperado

Após a correção:
- ✅ Usuário solicita reset de senha
- ✅ Email é enviado automaticamente
- ✅ Link de reset funciona corretamente
- ✅ Nova senha é definida com sucesso

---

**Status**: 🔧 Aguardando correção das configurações de produção