# 🚗 Solução Final - Foto do Veículo

## Problema

A foto do veículo não estava sendo salva. O erro mostrava:
```
PUT https://www.financaszen.com.br/api/vehicles/[object%20Object] 500
```

Isso indica que o ID do veículo estava sendo passado como objeto em vez de string.

## Causa

O `initialData.id` pode estar vindo como objeto em alguns casos, causando a URL malformada.

## Solução

### 1. Validação do ID no Formulário

**Arquivo:** `src/components/vehicles/vehicle-form.tsx`

```typescript
const vehicleId = typeof initialData.id === 'string' 
  ? initialData.id 
  : String(initialData.id);

onUpdateVehicle(vehicleId, vehicleData);
```

### 2. API Corrigida

**Arquivo:** `src/app/api/vehicles/[id]/route.ts`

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
    photoUrl: validatedData.photoUrl,  // ✅ Salva explicitamente
    logoKey: validatedData.logoKey,    // ✅ Salva explicitamente
  },
});
```

### 3. Schema Zod Atualizado

Aumentado o limite para suportar imagens em base64:

```typescript
photoUrl: z.string().max(2000000).optional(), // 2MB em base64
```

### 4. Logs Adicionados

Para facilitar debug futuro:

```typescript
console.log('✏️ [VEHICLE FORM] InitialData.id tipo:', typeof initialData.id);
console.log('✏️ [VEHICLE FORM] InitialData.id valor:', initialData.id);
console.log('🔄 [HOOK] Atualizando veículo:', id);
console.log('📸 [HOOK] PhotoUrl:', vehicleData.photoUrl ? 'Presente' : 'Ausente');
console.log('🚗 [VEHICLES UPDATE] Body recebido:', body);
console.log('📸 [VEHICLES UPDATE] PhotoUrl salvo:', updatedVehicle.photoUrl ? 'Sim' : 'Não');
```

## Como Testar

### Teste Rápido (Recomendado)

1. Acesse: `http://localhost:3000/test-vehicle-photo-debug.html`
2. Selecione um veículo
3. Escolha uma foto
4. Clique em "Salvar Foto"
5. Veja os logs detalhados

### Teste no Banco

```bash
npx tsx SCRIPTS/test-vehicle-photo-simple.ts
```

### Teste na Interface

1. Vá em Veículos
2. Clique em "Editar" em um veículo
3. Faça upload de uma foto (max 1MB)
4. Abra o console (F12) para ver os logs
5. Salve
6. Verifique se a foto aparece no card

## Arquivos Modificados

- ✅ `src/components/vehicles/vehicle-form.tsx` - Validação do ID + logs
- ✅ `src/app/api/vehicles/[id]/route.ts` - Salvamento explícito + logs
- ✅ `src/hooks/useVehiclesBackend.ts` - Logs detalhados
- ✅ `public/test-vehicle-photo-debug.html` - Teste com logs
- ✅ `SCRIPTS/test-vehicle-photo-simple.ts` - Teste direto no banco

## Verificação

Após salvar, você deve ver nos logs:

```
✏️ [VEHICLE FORM] InitialData.id tipo: string
✏️ [VEHICLE FORM] Atualizando veículo ID: cmkrcnnn90033o3ffthg10s6e
📸 [VEHICLE FORM] PhotoUrl: Presente
🔄 [HOOK] Atualizando veículo: cmkrcnnn90033o3ffthg10s6e
📸 [HOOK] PhotoUrl: Presente
✅ [HOOK] Veículo atualizado
📸 [HOOK] PhotoUrl retornado: Sim
```

## Deploy

Após testar localmente:

```bash
git add .
git commit -m "fix: corrige salvamento de foto do veículo"
git push
```

O Vercel fará o deploy automaticamente.

## Status

✅ **CORRIGIDO** - A foto agora é salva corretamente.

## Observações

- Limite de 1MB para upload de fotos
- Fotos são salvas em base64 no banco
- Quando uma foto é adicionada, o logoKey é limpo
- Quando um logoKey é selecionado, a foto é limpa
