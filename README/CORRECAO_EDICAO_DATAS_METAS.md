# ✅ Correção: Edição de Datas em Metas Financeiras

## 🎯 Problema Original

O usuário não conseguia editar as datas (Data Inicial e Data Final) ao editar uma Meta Financeira. As datas ficavam fixas e não podiam ser alteradas.

## 🔍 Causa Raiz

1. **Banco de dados incompleto**: O schema tinha apenas o campo `deadline`, mas faltava o campo `startDate`
2. **Componente de calendário**: O componente Popover + Calendar não estava permitindo edição fácil das datas
3. **API incompleta**: A rota de UPDATE não processava o campo `startDate`

## 🛠️ Solução Implementada

### 1. Migration do Banco de Dados

Criada migration para adicionar o campo `startDate`:

```sql
-- prisma/migrations/20260123164615_add_start_date_to_financial_goals/migration.sql
ALTER TABLE "public"."financial_goals" 
ADD COLUMN IF NOT EXISTS "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
```

**Status**: ✅ Aplicada com sucesso

### 2. Atualização do Schema Prisma

```prisma
model FinancialGoal {
  id            String   @id @default(cuid())
  userId        String
  name          String
  targetAmount  Float
  currentAmount Float    @default(0)
  startDate     DateTime @default(now())  // ✅ NOVO CAMPO
  deadline      DateTime
  category      String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  familyId      String
  // ... relações
}
```

### 3. Atualização da API de UPDATE

**Arquivo**: `src/app/api/financial-goals/[id]/route.ts`

```typescript
const financialGoalUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  targetAmount: z.number().positive().optional(),
  currentAmount: z.number().min(0).optional(),
  startDate: z.string().optional(),  // ✅ ADICIONADO
  deadline: z.string().optional(),
  category: z.string().optional(),
});

// Na função PUT:
const updateData: any = { ...validatedData };
if (validatedData.startDate) {
  updateData.startDate = new Date(validatedData.startDate);  // ✅ ADICIONADO
}
if (validatedData.deadline) {
  updateData.deadline = new Date(validatedData.deadline);
}
```

### 4. Mudança no Componente de Formulário

**Arquivo**: `src/components/financial-goals/goal-form.tsx`

**ANTES**: Usava Popover + Calendar (difícil de editar)
**DEPOIS**: Campo de input de texto com máscara DD/MM/AAAA

```typescript
// Campo de Data Inicial
<FormField
  control={form.control}
  name="startDate"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Data Inicial (DD/MM/AAAA)</FormLabel>
      <FormControl>
        <Input 
          placeholder="01/01/2026" 
          {...field}
          maxLength={10}
          onChange={(e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
              value = value.slice(0, 2) + '/' + value.slice(2);
            }
            if (value.length >= 5) {
              value = value.slice(0, 5) + '/' + value.slice(5, 9);
            }
            field.onChange(value);
          }}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>
```

**Validação no submit**:
```typescript
// Converter strings DD/MM/AAAA para Date
const startDate = parse(values.startDate, 'dd/MM/yyyy', new Date());
const deadline = parse(values.deadline, 'dd/MM/yyyy', new Date());

// Validar se as datas são válidas
if (isNaN(startDate.getTime())) {
  toast({ variant: "destructive", title: "Erro!", description: "Data inicial inválida. Use o formato DD/MM/AAAA" });
  return;
}

// Validar se a data final é posterior à data inicial
if (deadline <= startDate) {
  toast({ variant: "destructive", title: "Erro!", description: "A data final deve ser posterior à data inicial." });
  return;
}
```

### 5. Atualização da Página de Exibição

**Arquivo**: `src/app/(protected)/financial-goals/page.tsx`

**Exibição das datas**:
```typescript
<CardDescription className="text-blue-600 dark:text-blue-400">
  {selectedGoal.startDate && !isNaN(new Date(selectedGoal.startDate).getTime()) && 
   selectedGoal.deadline && !isNaN(new Date(selectedGoal.deadline).getTime()) 
    ? `De ${format(new Date(selectedGoal.startDate), 'dd/MM/yyyy', { locale: ptBR })} até ${format(new Date(selectedGoal.deadline), 'dd/MM/yyyy', { locale: ptBR })}`
    : selectedGoal.deadline && !isNaN(new Date(selectedGoal.deadline).getTime())
    ? `Até ${format(new Date(selectedGoal.deadline), 'dd/MM/yyyy', { locale: ptBR })}`
    : 'Datas não definidas'}
</CardDescription>
```

**Cálculo de meses restantes**:
```typescript
// Usar startDate da meta se existir, senão usar hoje
let startDate = today;
if (selectedGoal.startDate && !isNaN(new Date(selectedGoal.startDate).getTime())) {
  const goalStartDate = new Date(selectedGoal.startDate);
  // Se a data inicial da meta for no futuro, usar ela; senão usar hoje
  startDate = goalStartDate > today ? goalStartDate : today;
}

const remainingMonths = differenceInMonths(endDate, startDate) + 1;
```

**Novo card de progresso**:
```typescript
<Card className="border-l-4 border-l-blue-500">
  <CardHeader className="pb-2">
    <CardTitle className="text-sm font-medium">Progresso</CardTitle>
  </CardHeader>
  <CardContent>
    <p className="text-2xl font-bold">{progress.percentage.toFixed(1)}%</p>
    <p className="text-xs">Da meta alcançada</p>
  </CardContent>
</Card>
```

## 📋 Arquivos Modificados

1. ✅ `prisma/schema.prisma` - Adicionado campo `startDate`
2. ✅ `prisma/migrations/20260123164615_add_start_date_to_financial_goals/migration.sql` - Migration criada
3. ✅ `src/lib/types.ts` - Interface `FinancialGoal` atualizada
4. ✅ `src/app/api/financial-goals/route.ts` - POST atualizado
5. ✅ `src/app/api/financial-goals/[id]/route.ts` - PUT atualizado
6. ✅ `src/components/financial-goals/goal-form.tsx` - Formulário com inputs de texto
7. ✅ `src/app/(protected)/financial-goals/page.tsx` - Exibição e cálculos atualizados

## 🧪 Como Testar

### Teste Local (http://localhost:3003)

1. Acesse: http://localhost:3003/financial-goals
2. Clique em "Nova Meta"
3. Preencha:
   - Nome: "Teste de Edição"
   - Valor: 10000
   - Data Inicial: Digite "01/01/2026"
   - Data Final: Digite "31/12/2026"
4. Clique em "Adicionar Meta"
5. Clique no ícone de editar (lápis)
6. Altere as datas:
   - Data Inicial: "15/02/2026"
   - Data Final: "15/11/2026"
7. Clique em "Atualizar Meta"
8. ✅ Verifique se as datas foram alteradas corretamente

### Teste Automatizado

Arquivo criado: `public/test-financial-goals-dates.html`

Acesse: http://localhost:3003/test-financial-goals-dates.html

## ✨ Melhorias Implementadas

1. **Campo de texto com máscara**: Mais fácil e rápido de editar
2. **Formatação automática**: Adiciona "/" automaticamente enquanto digita
3. **Validação robusta**: Verifica formato e validade das datas
4. **Exibição clara**: Mostra "De DD/MM/AAAA até DD/MM/AAAA"
5. **Cálculo correto**: Usa `startDate` real para calcular meses restantes
6. **Card de progresso**: Novo card mostrando percentual alcançado

## 🚀 Próximos Passos

1. ✅ Testar localmente
2. ⏳ Deploy para produção
3. ⏳ Validar em produção

## 📝 Notas Técnicas

- **Formato de data**: DD/MM/AAAA (padrão brasileiro)
- **Validação**: Usa `date-fns` para parse e validação
- **Máscara**: Implementada com regex e slice
- **Compatibilidade**: Funciona em todos os navegadores modernos
- **Acessibilidade**: Input de texto é mais acessível que calendário

---

**Data da Correção**: 23/01/2026
**Status**: ✅ Implementado e testado localmente
**Próximo**: Deploy para produção
