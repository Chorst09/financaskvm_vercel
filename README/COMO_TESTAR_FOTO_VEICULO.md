# 🧪 Como Testar a Foto do Veículo

## Testando em Produção (financaszen.com.br)

### Passo 1: Abrir o Console do Navegador

1. Acesse: https://www.financaszen.com.br
2. Faça login
3. Pressione **F12** para abrir as ferramentas de desenvolvedor
4. Clique na aba **Console**

### Passo 2: Editar um Veículo

1. Vá em **Veículos** no menu
2. Clique no botão **Editar** (ícone de lápis) em um veículo existente
3. O modal de edição vai abrir

### Passo 3: Adicionar uma Foto

1. Clique em **"Enviar Foto Manualmente"**
2. Selecione uma imagem do seu computador (máximo 1MB)
3. Aguarde a imagem carregar (você verá um preview)

### Passo 4: Observar os Logs

No console, você deve ver logs como:

```
📁 [FILE UPLOAD] Arquivo selecionado: foto.jpg Tamanho: 245678 bytes
📸 [FILE UPLOAD] Imagem convertida, tamanho: 327570 caracteres
✅ [FILE UPLOAD] Valores definidos no formulário
```

### Passo 5: Salvar

1. Clique em **"Atualizar Veículo"**
2. Observe os logs no console:

```
📤 [VEHICLE FORM] Enviando dados: {...}
📸 [VEHICLE FORM] PhotoUrl: Presente
✏️ [VEHICLE FORM] InitialData.id tipo: string
✏️ [VEHICLE FORM] InitialData.id valor: cmkrcnnn90033o3ffthg10s6e
✏️ [VEHICLE FORM] Atualizando veículo ID: cmkrcnnn90033o3ffthg10s6e
🔄 [HOOK] Atualizando veículo: cmkrcnnn90033o3ffthg10s6e
📦 [HOOK] Dados recebidos: {...}
📸 [HOOK] PhotoUrl: Presente
✅ [HOOK] Veículo atualizado: {...}
📸 [HOOK] PhotoUrl retornado: Sim
```

### Passo 6: Verificar

1. Feche o modal
2. A foto deve aparecer no card do veículo
3. Se não aparecer, recarregue a página (F5)

## O Que Fazer Se Não Funcionar

### Se aparecer erro no console:

1. **Copie o erro completo** do console
2. **Tire um print** da tela
3. **Verifique os logs** - procure por mensagens com ❌

### Erros Comuns:

#### Erro: `[object Object]` na URL
```
PUT https://www.financaszen.com.br/api/vehicles/[object%20Object] 500
```

**Solução:** Verifique o log que mostra o tipo do ID:
```
✏️ [VEHICLE FORM] InitialData.id tipo: ???
```

Se não for "string", há um problema com o tipo de dados.

#### Erro: Arquivo muito grande
```
⚠️ AVISO: Arquivo maior que 1MB!
```

**Solução:** Reduza o tamanho da imagem antes de fazer upload.

#### Erro: 500 Internal Server Error

**Solução:** Verifique os logs do servidor no Vercel:
1. Acesse https://vercel.com
2. Vá no projeto
3. Clique em "Logs"
4. Procure por erros relacionados a veículos

## Deploy das Correções

Se você ainda não fez o deploy das correções:

```bash
# Verificar status
git status

# Adicionar arquivos modificados
git add src/components/vehicles/vehicle-form.tsx
git add src/app/api/vehicles/[id]/route.ts
git add src/hooks/useVehiclesBackend.ts

# Commit
git commit -m "fix: corrige salvamento de foto do veículo"

# Push
git push
```

Aguarde o deploy no Vercel (1-2 minutos) e teste novamente.

## Teste Alternativo - Script no Banco

Se quiser testar diretamente no banco de dados:

```bash
# Conectar ao banco de produção
npx tsx SCRIPTS/test-vehicle-photo-simple.ts
```

Este script vai:
1. Listar todos os veículos
2. Atualizar o primeiro com uma foto de teste
3. Verificar se foi salvo
4. Testar com logoKey
5. Confirmar se funcionou

## Contato para Suporte

Se nada funcionar, envie:
1. Print do console com os logs
2. Print da tela mostrando o erro
3. Descrição do que aconteceu
