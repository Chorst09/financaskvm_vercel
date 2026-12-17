# 🚀 Deploy - Correção Foto do Veículo

## Resumo da Correção

Corrigido o problema onde a foto do veículo não estava sendo salva. O erro era causado por:
1. ID sendo passado como objeto em vez de string
2. API não salvando explicitamente os campos `photoUrl` e `logoKey`
3. Schema Zod com limite muito baixo para imagens base64

## Arquivos Modificados

### 1. Formulário de Veículo
**Arquivo:** `src/components/vehicles/vehicle-form.tsx`

**Mudanças:**
- ✅ Validação do tipo do ID antes de enviar
- ✅ Conversão para string se necessário
- ✅ Logs detalhados do upload de arquivo
- ✅ Logs do processo de salvamento
- ✅ Schema Zod com limite de 2MB

### 2. API de Veículos
**Arquivo:** `src/app/api/vehicles/[id]/route.ts`

**Mudanças:**
- ✅ Salvamento explícito de `photoUrl` e `logoKey`
- ✅ Logs detalhados da requisição
- ✅ Schema Zod com limite de 2MB
- ✅ Validação dos dados recebidos

### 3. Hook de Veículos
**Arquivo:** `src/hooks/useVehiclesBackend.ts`

**Mudanças:**
- ✅ Logs detalhados da atualização
- ✅ Logs da resposta da API
- ✅ Melhor tratamento de erros

### 4. Arquivos de Teste Criados
- ✅ `public/test-vehicle-photo-debug.html` - Teste HTML com logs
- ✅ `public/test-vehicle-photo-update.html` - Teste HTML simples
- ✅ `SCRIPTS/test-vehicle-photo-simple.ts` - Teste direto no banco

### 5. Documentação Criada
- ✅ `README/CORRECAO_FOTO_VEICULO.md` - Documentação técnica
- ✅ `README/SOLUCAO_FOTO_VEICULO_FINAL.md` - Solução final
- ✅ `README/COMO_TESTAR_FOTO_VEICULO.md` - Guia de teste
- ✅ `README/DEPLOY_CORRECAO_FOTO_VEICULO.md` - Este arquivo

## Como Fazer o Deploy

### Opção 1: Deploy Completo (Recomendado)

```bash
# Verificar arquivos modificados
git status

# Adicionar todos os arquivos
git add .

# Commit
git commit -m "fix: corrige salvamento de foto do veículo

- Adiciona validação de tipo do ID no formulário
- Salva explicitamente photoUrl e logoKey na API
- Aumenta limite do schema Zod para 2MB
- Adiciona logs detalhados em todas as camadas
- Cria testes e documentação"

# Push
git push
```

### Opção 2: Deploy Apenas dos Arquivos Essenciais

```bash
# Adicionar apenas os arquivos de código
git add src/components/vehicles/vehicle-form.tsx
git add src/app/api/vehicles/[id]/route.ts
git add src/hooks/useVehiclesBackend.ts

# Commit
git commit -m "fix: corrige salvamento de foto do veículo"

# Push
git push
```

## Verificação do Deploy

### 1. Acompanhar no Vercel

1. Acesse: https://vercel.com
2. Vá no projeto "financaszen"
3. Aguarde o deploy completar (1-2 minutos)
4. Verifique se não há erros

### 2. Testar em Produção

Após o deploy:

1. Acesse: https://www.financaszen.com.br
2. Faça login
3. Vá em **Veículos**
4. Edite um veículo
5. Adicione uma foto
6. Abra o console (F12) e veja os logs
7. Salve e verifique se a foto aparece

### 3. Verificar Logs

No console do navegador, você deve ver:

```
✏️ [VEHICLE FORM] InitialData.id tipo: string
✏️ [VEHICLE FORM] Atualizando veículo ID: [id-do-veiculo]
📸 [VEHICLE FORM] PhotoUrl: Presente
🔄 [HOOK] Atualizando veículo: [id-do-veiculo]
📸 [HOOK] PhotoUrl: Presente
✅ [HOOK] Veículo atualizado
📸 [HOOK] PhotoUrl retornado: Sim
```

## Rollback (Se Necessário)

Se algo der errado:

```bash
# Voltar para o commit anterior
git revert HEAD

# Push
git push
```

## Checklist Pós-Deploy

- [ ] Deploy completou sem erros no Vercel
- [ ] Site está acessível
- [ ] Login funciona normalmente
- [ ] Página de veículos carrega
- [ ] Consegue editar um veículo
- [ ] Consegue fazer upload de foto
- [ ] Foto aparece após salvar
- [ ] Logs aparecem no console
- [ ] Não há erros 500 na API

## Próximos Passos

Após confirmar que está funcionando:

1. ✅ Testar com diferentes tamanhos de imagem
2. ✅ Testar com diferentes formatos (JPG, PNG, WebP)
3. ✅ Testar a seleção de logoKey
4. ✅ Testar a alternância entre foto e logo
5. ✅ Remover os logs de debug (opcional)

## Suporte

Se encontrar problemas:

1. Verifique os logs do Vercel
2. Verifique o console do navegador
3. Execute o script de teste: `npx tsx SCRIPTS/test-vehicle-photo-simple.ts`
4. Consulte: `README/COMO_TESTAR_FOTO_VEICULO.md`

## Status

🟡 **AGUARDANDO DEPLOY** - Faça o push das alterações para produção.

Após o deploy:
✅ **DEPLOYED** - Correção aplicada em produção.
