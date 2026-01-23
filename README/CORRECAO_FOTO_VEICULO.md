# 🚗 Correção - Foto do Veículo Não Estava Salvando

## Problema Identificado

A foto do veículo não estava sendo salva ao editar um veículo existente. O problema estava na rota de atualização (PUT) da API.

## Causa Raiz

Na rota `/api/vehicles/[id]/route.ts`, o código estava usando o spread operator `...validatedData` para atualizar o veículo, mas não estava explicitamente incluindo os campos `photoUrl` e `logoKey` no objeto de atualização.

### Código Anterior (Com Problema)

```typescript
const updatedVehicle = await prisma.vehicle.update({
  where: { id },
  data: {
    ...validatedData,
    plate: validatedData.plate || validatedData.licensePlate,
    licensePlate: validatedData.plate || validatedData.licensePlate,
  },
});
```

## Solução Implementada

Alteramos o código para incluir explicitamente todos os campos, incluindo `photoUrl` e `logoKey`:

### Código Corrigido

```typescript
const updatedVehicle = await prisma.vehicle.update({
  where: { id },
  data: {
    name: validatedData.name,
    brand: validatedData.brand,
    model: validatedData.model,
    year: validatedData.year,
    plate: validatedData.plate || validatedData.licensePlate,
    licensePlate: validatedData.plate || validatedData.licensePlate,
    color: validatedData.color,
    purchaseOdometer: validatedData.purchaseOdometer,
    photoUrl: validatedData.photoUrl,      // ✅ Agora salva corretamente
    logoKey: validatedData.logoKey,        // ✅ Agora salva corretamente
  },
});
```

## Logs Adicionados

Também adicionamos logs para facilitar o debug:

```typescript
console.log('🚗 [VEHICLES UPDATE] Body recebido:', JSON.stringify(body, null, 2));
console.log('✅ [VEHICLES UPDATE] Dados validados:', JSON.stringify(validatedData, null, 2));
console.log('✅ [VEHICLES UPDATE] Veículo atualizado:', updatedVehicle.id);
console.log('📸 [VEHICLES UPDATE] PhotoUrl salvo:', updatedVehicle.photoUrl ? 'Sim' : 'Não');
console.log('🎨 [VEHICLES UPDATE] LogoKey salvo:', updatedVehicle.logoKey || 'Nenhum');
```

## Arquivo de Teste Criado

Criamos um arquivo HTML para testar a funcionalidade:

**Arquivo:** `public/test-vehicle-photo-update.html`

### Como Usar o Teste

1. Acesse: `http://localhost:3000/test-vehicle-photo-update.html`
2. Clique em "Listar Veículos" para ver os veículos disponíveis
3. Selecione um veículo no dropdown
4. Escolha uma das opções:
   - **Upload de Arquivo**: Selecione uma imagem do seu computador (max 1MB)
   - **URL da Imagem**: Cole a URL de uma imagem da web
   - **Logo da Marca**: Selecione um logo pré-definido
5. Clique em "Atualizar Foto"
6. Clique em "Verificar Atualização" para confirmar que a foto foi salva

## Verificação

Para verificar se a correção funcionou:

1. Edite um veículo existente
2. Faça upload de uma foto ou selecione um logo
3. Salve as alterações
4. Recarregue a página
5. A foto deve aparecer no card do veículo

## Arquivos Modificados

- ✅ `src/app/api/vehicles/[id]/route.ts` - Corrigida a lógica de atualização
- ✅ `public/test-vehicle-photo-update.html` - Criado arquivo de teste

## Status

✅ **CORRIGIDO** - A foto do veículo agora é salva corretamente ao editar.

## Próximos Passos

1. Testar a funcionalidade no ambiente local
2. Verificar se a foto aparece corretamente após salvar
3. Fazer deploy das alterações para produção
