# Passo a Passo: Configurar CRON_SECRET

## ⚠️ IMPORTANTE: Siga exatamente estes passos

### Passo 1: Acessar Configurações do Projeto

1. Abra seu navegador
2. Acesse: https://vercel.com/chorstconsult-6872s-projects/financas-neon
3. Clique na aba **Settings** (no topo da página)

### Passo 2: Ir para Environment Variables

1. No menu lateral esquerdo, clique em **Environment Variables**
2. Você verá uma lista de variáveis já configuradas

### Passo 3: Adicionar Nova Variável

1. Clique no botão **Add New** (canto superior direito)
2. Um formulário aparecerá com 3 campos

### Passo 4: Preencher os Campos

**Campo 1 - Key (Nome da Variável)**:
```
CRON_SECRET
```

**Campo 2 - Value (Valor)**:
```
4f2808a636c5969cadbbce7c418de66378355f4296010ec481870b50de01d4b3
```

**Campo 3 - Environments (Ambientes)**:
- ✅ Marque: **Production**
- ✅ Marque: **Preview**
- ✅ Marque: **Development**

### Passo 5: Salvar

1. Clique no botão **Save** (no final do formulário)
2. Aguarde a confirmação (aparecerá uma mensagem de sucesso)

### Passo 6: Verificar se Foi Salvo

1. Volte para a lista de Environment Variables
2. Você deve ver `CRON_SECRET` na lista
3. O valor estará oculto (mostrará apenas `***`)

### Passo 7: Fazer Redeploy

**Opção A - Pelo Dashboard do Vercel**:
1. Vá para a aba **Deployments**
2. Clique nos 3 pontinhos (...) do último deployment
3. Clique em **Redeploy**
4. Confirme clicando em **Redeploy** novamente

**Opção B - Pelo Terminal**:
```bash
vercel --prod --force --yes
```

### Passo 8: Aguardar Deploy Completar

Aguarde até ver:
```
✅ Production: https://financas-neon-xxxxx.vercel.app
```

### Passo 9: Testar

Execute no terminal:
```bash
curl -X GET \
  -H "Authorization: Bearer 4f2808a636c5969cadbbce7c418de66378355f4296010ec481870b50de01d4b3" \
  https://financas-neon.vercel.app/api/cron/check-licenses
```

**Resultado Esperado** (sucesso):
```json
{
  "success": true,
  "processed": {
    "licensesExpiringSoon": 0,
    "licensesExpiring30Days": 0,
    "expiredLicenses": 0,
    "trialsExpiring5Days": 0,
    "trialsExpiringSoon": 0,
    "expiredTrials": 0
  }
}
```

**Se ainda retornar** `{"error":"Não autorizado"}`:
- Verifique se a variável foi realmente salva
- Verifique se o deploy completou
- Aguarde 1-2 minutos e teste novamente

---

## Alternativa: Verificar Variáveis via CLI

Execute no terminal:
```bash
vercel env ls
```

Você deve ver `CRON_SECRET` na lista.

---

## Troubleshooting

### Problema: Variável não aparece na lista
**Solução**: Repita os passos 3-5

### Problema: Deploy não pega a variável
**Solução**: 
1. Delete a variável
2. Adicione novamente
3. Faça redeploy

### Problema: Ainda retorna "Não autorizado"
**Solução**:
1. Verifique se copiou o token corretamente (sem espaços)
2. Verifique se marcou "Production" ao salvar
3. Aguarde 2-3 minutos após o deploy

---

## Confirmação Final

Quando funcionar, você verá:
```json
{
  "success": true,
  "processed": { ... }
}
```

Isso significa que:
✅ CRON_SECRET está configurado
✅ Sistema de emails automáticos está ativo
✅ Cron rodará diariamente às 9h UTC

---

**Token para usar**: `4f2808a636c5969cadbbce7c418de66378355f4296010ec481870b50de01d4b3`

**Guarde esse token em local seguro!**
