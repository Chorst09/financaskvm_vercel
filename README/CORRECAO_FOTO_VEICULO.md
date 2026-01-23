# 🚗 Correção - Foto do Veículo Não Estava Salvando

## Problema Identificado

A foto do veículo não estava sendo salva ao editar um veículo existente. Havia dois problemas:

1. **API de atualização**: Não estava explicitamente salvando `photoUrl` e `logoKey`
2. **Formulário**: Estava passando os dados no formato errado para o hook

## Causas Raiz

### 1. API - Rota PUT

Na rota `/api/vehicles/[id]/route.ts`, o código estava usando o spread operator mas não garantia que os campos fossem salvos.

### 2. Formulário - Chamada Incorreta

O formulário chamava `onUpdateVehicle({ ...vehicleData, id: initialData.id })` mas o hook esperava `onUpdateVehicle(id, vehicleData)`.

## Soluções Implementadas

### 1. Corrigida a API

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
    photoUrl: validatedData.photoUrl,      // ✅ Agora salva corretamente
    logoKey: validatedData.logoKey,        // ✅ Agora salva corretamente
  },
});
```

### 2. Corrigido o Formulário

**Arquivo:** `src/components/vehicles/vehicle-form.tsx`

**Antes:**
```typescript
interface VehicleFormProps {
  onUpdateVehicle: (data: Vehicle) => void;
}

// No onSubmit:
onUpdateVehicle({ ...vehicleData, id: initialData.id });
```

**Depois:**
```typescript
interface VehicleFormProps {
  onUpdateVehicle: (id: string, data: VehicleFormData) => void;
}

// No onSubmit:
onUpdateVehicle(initialData.id, vehicleData);
```

### 3. Adicionados Logs de Debug

**No Formulário:**
```typescript
console.log('📤 [VEHICLE FORM] Enviando dados:', vehicleData);
console.log('📸 [VEHICLE FORM] PhotoUrl:', vehicleData.photoUrl ? 'Presente' : 'Ausente');
console.log('🎨 [VEHICLE FORM] LogoKey:', vehicleData.logoKey || 'Nenhum');
```

**No Hook:**
```typescript
console.log('🔄 [HOOK] Atualizando veículo:', id);
console.log('📦 [HOOK] Dados recebidos:', vehicleData);
console.log('📸 [HOOK] PhotoUrl:', vehicleData.photoUrl ? 'Presente' : 'Ausente');
```

**Na API:**
```typescript
console.log('🚗 [VEHICLES UPDATE] Body recebido:', JSON.stringify(body, null, 2));
console.log('✅ [VEHICLES UPDATE] Dados validados:', JSON.stringify(validatedData, null, 2));
console.log('📸 [VEHICLES UPDATE] PhotoUrl salvo:', updatedVehicle.photoUrl ? 'Sim' : 'Não');
```

## Testes Criados

### 1. Teste HTML Interativo

**Arquivo:** `public/test-vehicle-photo-update.html`

Acesse: `http://localhost:3000/test-vehicle-photo-update.html`

### 2. Teste com Debug Completo (RECOMENDADO)

**Arquivo:** `public/test-vehicle-photo-debug.html`

Acesse: `http://localhost:3000/test-vehicle-photo-debug.html`

Este teste mostra logs detalhados de cada etapa:
- Carregamento dos veículos
- Leitura do arquivo
- Conversão para base64
- Envio para API
- Verificação no banco

### 3. Script de Teste Direto no Banco

**Arquivo:** `SCRIPTS/test-vehicle-photo-simple.ts`

Execute:
```bash
npx tsx SCRIPTS/test-vehicle-photo-simple.ts
```

Este script testa diretamente no banco de dados:
- Lista todos os veículos
- Atualiza o primeiro com uma foto de teste
- Verifica se foi salvo
- Testa com logoKey
- Verifica se o logoKey foi salvo

## Como Testar

### Opção 1: Interface Web

1. Acesse a página de veículos
2. Clique em "Editar" em um veículo
3. Faça upload de uma foto ou selecione um logo
4. Salve
5. Verifique se a foto aparece no card do veículo

### Opção 2: Script de Teste

```bash
npx tsx SCRIPTS/test-vehicle-photo-simple.ts
```

### Opção 3: Console do Navegador

1. Abra o console (F12)
2. Edite um veículo e adicione uma foto
3. Observe os logs:
   - `📤 [VEHICLE FORM]` - Dados sendo enviados
   - `🔄 [HOOK]` - Hook recebendo dados
   - `🚗 [VEHICLES UPDATE]` - API processando
   - `✅ [VEHICLES UPDATE]` - Confirmação de salvamento

## Arquivos Modificados

- ✅ `src/app/api/vehicles/[id]/route.ts` - API corrigida
- ✅ `src/components/vehicles/vehicle-form.tsx` - Formulário corrigido
- ✅ `src/hooks/useVehiclesBackend.ts` - Logs adicionados
- ✅ `public/test-vehicle-photo-update.html` - Teste HTML criado
- ✅ `SCRIPTS/test-vehicle-photo-simple.ts` - Script de teste criado

## Status

✅ **CORRIGIDO** - A foto do veículo agora é salva corretamente ao editar.

## Próximos Passos

1. ✅ Testar localmente com o script
2. ✅ Testar na interface web
3. ⏳ Fazer deploy para produção
