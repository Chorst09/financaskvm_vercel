# 🔧 Correção: Criação de Veículo Não Funciona

## 🐛 Problema Identificado

O sistema não está salvando veículos novos. Possíveis causas:

### 1. Constraint Unique no Schema

O schema do Prisma tem:
```prisma
@@unique([familyId, licensePlate])
```

Quando `familyId` é `null`, isso pode causar problemas de constraint.

### 2. Campo licensePlate vs plate

Há confusão entre os campos:
- `licensePlate` (obrigatório no schema)
- `plate` (opcional)

## ✅ Correções Aplicadas

### 1. API Corrigida (`src/app/api/vehicles/route.ts`)

```typescript
// Aceita tanto plate quanto licensePlate
const { name, brand, model, year, plate, licensePlate, color, purchaseOdometer, photoUrl, logoKey } = body;

// Usa o que estiver disponível
const finalPlate = plate || licensePlate || `TEMP-${Date.now()}`;

const vehicleData = {
  userId,
  familyId: null,
  name,
  brand,
  model,
  year: typeof year === 'string' ? parseInt(year) : year,
  licensePlate: finalPlate, // Sempre preenche
  plate: plate || licensePlate || null,
  color: color || null,
  purchaseOdometer: purchaseOdometer ? parseInt(purchaseOdometer) : null,
  photoUrl: photoUrl || null,
  logoKey: logoKey || null,
};
```

### 2. Logs Detalhados

A API agora tem logs completos para debug:
- `📝 [VEHICLES API] Body recebido`
- `🚗 [VEHICLES API] Criando veículo`
- `💾 [VEHICLES API] Dados para inserção`
- `✅ [VEHICLES API] Veículo criado com sucesso`
- `❌ [VEHICLES API] Erro ao criar veículo`

## 🧪 Como Testar

### Teste 1: Via HTML (Recomendado)

```bash
# 1. Inicie o servidor
npm run dev

# 2. Faça login
# Acesse http://localhost:3000

# 3. Abra o teste
# Acesse http://localhost:3000/test-create-vehicle.html

# 4. Clique em "Criar Veículo"
# 5. Verifique os logs no console do navegador (F12)
```

### Teste 2: Via Interface

1. Acesse a página de Veículos
2. Clique em "Novo Veículo"
3. Preencha os campos obrigatórios:
   - Nome
   - Marca
   - Modelo
   - Ano
4. Clique em "Adicionar Veículo"
5. Verifique se aparece na lista

### Teste 3: Via Console do Servidor

Abra o terminal onde o servidor está rodando e observe os logs:

```
🚗 [VEHICLES API] POST request recebido
🔐 [VEHICLES API] Sessão: Encontrada
👤 [VEHICLES API] User ID: cmk...
📝 [VEHICLES API] Body recebido: {...}
🚗 [VEHICLES API] Criando veículo: {...}
💾 [VEHICLES API] Dados para inserção: {...}
✅ [VEHICLES API] Veículo criado com sucesso: cmk...
```

## 🔍 Diagnóstico de Problemas

### Problema: Erro "Campos obrigatórios"

**Causa:** Faltam campos obrigatórios (name, brand, model, year)

**Solução:** Preencha todos os campos obrigatórios

### Problema: Erro "Não autenticado"

**Causa:** Sessão expirada ou não logado

**Solução:**
1. Faça login no sistema
2. Tente novamente

### Problema: Erro "Unique constraint failed"

**Causa:** Já existe um veículo com a mesma placa no mesmo familyId

**Solução:**
1. Use uma placa diferente
2. Ou deixe o campo placa vazio (será gerado automaticamente)

### Problema: Veículo não aparece na lista

**Causa:** Problema de sincronização

**Solução:**
1. Recarregue a página (F5)
2. Ou clique em "Listar Veículos" no teste HTML

## 📊 Verificação no Banco

```bash
# Conectar ao banco
psql $DATABASE_URL

# Ver últimos veículos criados
SELECT 
  id, 
  name, 
  brand, 
  model, 
  year,
  "licensePlate",
  plate,
  "userId",
  "createdAt"
FROM "Vehicle"
ORDER BY "createdAt" DESC
LIMIT 5;

# Contar veículos por usuário
SELECT 
  "userId",
  COUNT(*) as total
FROM "Vehicle"
GROUP BY "userId";
```

## 🔧 Possível Solução Definitiva

Se o problema persistir, considere remover o constraint unique:

```prisma
model Vehicle {
  // ... campos ...
  
  // REMOVER esta linha:
  // @@unique([familyId, licensePlate])
  
  // OU mudar para:
  @@unique([userId, licensePlate])
  
  @@index([familyId])
  @@map("vehicles")
  @@schema("public")
}
```

Depois rodar:
```bash
npx prisma migrate dev --name remove_vehicle_unique_constraint
```

## 📝 Checklist de Debug

- [ ] Servidor está rodando?
- [ ] Usuário está logado?
- [ ] Campos obrigatórios preenchidos?
- [ ] Console do navegador sem erros?
- [ ] Console do servidor mostra logs?
- [ ] Banco de dados acessível?
- [ ] Prisma Client atualizado?

## 🎯 Próximos Passos

1. **Teste com o HTML:** `test-create-vehicle.html`
2. **Verifique os logs:** Console do navegador e servidor
3. **Confirme no banco:** Query SQL para ver se foi criado
4. **Se não funcionar:** Compartilhe os logs completos

## 📚 Arquivos Relacionados

- `src/app/api/vehicles/route.ts` - API de veículos
- `src/hooks/useVehiclesDB.ts` - Hook de veículos
- `src/lib/api-client.ts` - Cliente da API
- `prisma/schema.prisma` - Schema do banco
- `public/test-create-vehicle.html` - Teste standalone

---

**Data:** 23/01/2026  
**Status:** 🔧 Em investigação
