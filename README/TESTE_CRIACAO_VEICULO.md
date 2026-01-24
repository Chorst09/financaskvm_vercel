# 🚗 Teste de Criação de Veículo - Guia Completo

## 📋 Status

**Data:** 23/01/2026  
**Status:** 🧪 Pronto para teste

## 🎯 Objetivo

Testar se a criação de veículos está funcionando corretamente.

## ⚠️ Problema Identificado

A constraint no banco de dados:
```prisma
@@unique([familyId, licensePlate])
```

Pode causar problemas quando `familyId` é `null` e você tenta criar múltiplos veículos.

## 🚀 Como Testar

### Opção 1: Via Interface (Recomendado)

1. **Inicie o servidor:**
   ```bash
   npm run dev
   ```

2. **Faça login:**
   - Abra: http://localhost:3000
   - Login: **chorstconsult@gmail.com**

3. **Vá para Veículos:**
   - Menu lateral → Veículos

4. **Clique em "Novo Veículo"**

5. **Preencha o formulário:**
   - Nome: `Teste Veículo 1`
   - Marca: `Toyota`
   - Modelo: `Corolla`
   - Ano: `2020`
   - Placa: `ABC1234` (use uma placa única!)
   - Cor: `Prata` (opcional)

6. **Clique em "Salvar"**

7. **Observe:**
   - ✅ Veículo aparece na lista?
   - ✅ Mensagem de sucesso?
   - ❌ Erro aparece?

### Opção 2: Via Teste HTML

1. **Inicie o servidor:**
   ```bash
   npm run dev
   ```

2. **Faça login:**
   - Abra: http://localhost:3000
   - Login: **chorstconsult@gmail.com**

3. **Abra o teste:**
   - http://localhost:3000/test-create-vehicle.html

4. **Preencha o formulário de teste**

5. **Clique em "Criar Veículo"**

6. **Veja os logs no Console (F12)**

## 📊 Resultados Esperados

### ✅ Sucesso

**Console do Navegador:**
```javascript
✅ Veículo criado com sucesso!
{
  id: "...",
  name: "Teste Veículo 1",
  brand: "Toyota",
  model: "Corolla",
  year: 2020,
  plate: "ABC1234"
}
```

**Console do Servidor:**
```
🚗 [VEHICLES API] POST request recebido
🔐 [VEHICLES API] Sessão: Encontrada
👤 [VEHICLES API] User ID: cmkrbddme0000uszr3dhih381
📝 [VEHICLES API] Body recebido: {...}
💾 [VEHICLES API] Dados para inserção: {...}
✅ [VEHICLES API] Veículo criado com sucesso: [ID]
```

### ❌ Erro Comum 1: Placa Duplicada

**Mensagem:**
```
Unique constraint failed on the fields: (`familyId`,`licensePlate`)
```

**Causa:** Você já tem um veículo com essa placa.

**Solução:** Use uma placa diferente (ex: `ABC1235`, `XYZ9999`)

### ❌ Erro Comum 2: Campos Obrigatórios

**Mensagem:**
```
Campos obrigatórios: name, brand, model, year
```

**Causa:** Algum campo obrigatório está vazio.

**Solução:** Preencha todos os campos obrigatórios.

### ❌ Erro Comum 3: Não Autenticado

**Mensagem:**
```
401 - Não autenticado
```

**Causa:** Você não está logado.

**Solução:**
1. Faça login em: http://localhost:3000
2. Aguarde o dashboard carregar
3. Tente novamente

## 🔍 Verificar Veículos Existentes

Para ver quais veículos você já tem:

```bash
npx tsx SCRIPTS/check-user-data.ts
```

Ou via SQL:

```bash
npx prisma studio
```

Depois vá em: `Vehicle` → Filtrar por `userId: cmkrbddme0000uszr3dhih381`

## 🐛 Debug Detalhado

### Ver Logs Completos

**No navegador:**
1. Abra Console (F12)
2. Vá para aba "Network"
3. Tente criar o veículo
4. Clique na requisição `vehicles`
5. Veja:
   - Request Payload (dados enviados)
   - Response (resposta da API)

**No servidor:**
1. Veja o terminal onde rodou `npm run dev`
2. Procure por linhas com `[VEHICLES API]`
3. Copie todas as mensagens

### Testar API Diretamente

```bash
npx tsx SCRIPTS/test-vehicles-api.ts
```

## 🔧 Solução para Problema de Constraint

Se você continuar tendo problemas com placas duplicadas mesmo usando placas diferentes, pode ser um problema com a constraint quando `familyId` é `null`.

**Solução temporária:**

Use placas únicas com timestamp:
```
ABC-${Date.now()}
```

Exemplo: `ABC-1737665400000`

**Solução definitiva:**

Modificar o schema para permitir múltiplos veículos sem familyId:

```prisma
// Remover:
@@unique([familyId, licensePlate])

// Adicionar:
@@unique([userId, licensePlate])
```

Mas isso requer uma migration. Vamos testar primeiro!

## 📝 Checklist de Teste

- [ ] Servidor rodando
- [ ] Logado com chorstconsult@gmail.com
- [ ] Abriu página de veículos
- [ ] Clicou em "Novo Veículo"
- [ ] Preencheu todos os campos
- [ ] Usou placa única (ex: `TEST${Date.now()}`)
- [ ] Clicou em "Salvar"
- [ ] Viu mensagem de sucesso OU erro
- [ ] Copiou logs do console
- [ ] Copiou logs do servidor

## 📞 Compartilhar Resultados

Se não funcionar, compartilhe:

### 1. Console do Navegador (F12)

```
[Cole aqui os logs do console]
```

### 2. Console do Servidor (Terminal)

```
[Cole aqui as linhas com [VEHICLES API]]
```

### 3. Dados Enviados

```json
{
  "name": "...",
  "brand": "...",
  "model": "...",
  "year": ...,
  "plate": "..."
}
```

### 4. Erro Recebido

```
[Cole aqui a mensagem de erro completa]
```

## 💡 Dicas

1. **Use placas únicas:** Cada veículo precisa de uma placa diferente
2. **Preencha todos os campos:** name, brand, model, year são obrigatórios
3. **Esteja logado:** Verifique se está com a sessão ativa
4. **Veja os logs:** Console do navegador e do servidor têm informações úteis

---

**Criado em:** 23/01/2026  
**Objetivo:** Testar criação de veículos e identificar problemas
