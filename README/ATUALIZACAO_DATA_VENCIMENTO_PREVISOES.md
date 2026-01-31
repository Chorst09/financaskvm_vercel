# Atualização Automática de Data de Vencimento em Previsões

## Funcionalidade Implementada

Quando você altera a **data de vencimento** de uma previsão recorrente ou parcelada, o sistema agora atualiza automaticamente a data de vencimento de **todas as previsões futuras** relacionadas.

## Como Funciona

### 1. Detecção de Alteração
- O sistema detecta quando a data de vencimento foi alterada
- Verifica se a previsão é recorrente (`isRecurring`) ou parcelada (`isInstallment`)

### 2. Identificação de Previsões Relacionadas
O sistema busca todas as previsões futuras que atendem aos seguintes critérios:
- Mesma descrição
- Mesma categoria
- Mesmo valor
- Data posterior à previsão atual
- Mesmo cartão de crédito (se aplicável)

### 3. Atualização em Massa
- Todas as previsões futuras identificadas têm sua data de vencimento atualizada
- A nova data de vencimento usa o **dia** da nova data escolhida
- Mantém o mês e ano de cada previsão futura

## Exemplos de Uso

### Exemplo 1: Conta de Luz Recorrente
**Situação:** Você tem uma conta de luz recorrente que vence todo dia 10, mas a concessionária mudou o vencimento para dia 15.

**Ação:**
1. Edite a previsão de janeiro e altere a data de vencimento de 10/01 para 15/01
2. O sistema automaticamente atualiza:
   - Fevereiro: 15/02
   - Março: 15/03
   - Abril: 15/04
   - E assim por diante...

### Exemplo 2: Fatura de Cartão de Crédito
**Situação:** Seu cartão de crédito vence todo dia 5, mas você negociou com o banco para mudar para dia 20.

**Ação:**
1. Edite a previsão da fatura de janeiro e altere de 05/01 para 20/01
2. O sistema automaticamente atualiza todas as faturas futuras:
   - Fevereiro: 20/02
   - Março: 20/03
   - Abril: 20/04
   - E assim por diante...

### Exemplo 3: Parcelas de Compra
**Situação:** Você fez uma compra parcelada em 12x que vence dia 10, mas conseguiu renegociar para dia 25.

**Ação:**
1. Edite a primeira parcela e altere a data de vencimento de 10/01 para 25/01
2. O sistema automaticamente atualiza todas as parcelas restantes:
   - Parcela 2: 25/02
   - Parcela 3: 25/03
   - E assim por diante até a última parcela

## Benefícios

✅ **Economia de Tempo**: Não precisa editar cada previsão manualmente
✅ **Consistência**: Garante que todas as previsões futuras estejam sincronizadas
✅ **Menos Erros**: Evita esquecer de atualizar alguma previsão
✅ **Praticidade**: Especialmente útil para previsões de longo prazo

## Observações Importantes

⚠️ **Apenas Previsões Futuras**: Previsões de meses anteriores não são alteradas
⚠️ **Previsões Relacionadas**: Apenas previsões com mesma descrição, categoria e valor são atualizadas
⚠️ **Cartões de Crédito**: Para faturas de cartão, apenas as faturas do mesmo cartão são atualizadas
⚠️ **Irreversível**: A alteração é aplicada imediatamente e não pode ser desfeita automaticamente

## Logs do Sistema

O sistema registra todas as atualizações no console:
```
🔄 Data de vencimento alterada em previsão recorrente/parcelada
📅 Encontradas X previsões futuras para atualizar
✅ Atualizada previsão [ID] para vencimento dia [DIA]
✅ Todas as previsões futuras foram atualizadas
```

## Implementação Técnica

**Arquivo:** `src/app/api/forecasts/[id]/route.ts`

**Lógica:**
1. Compara a data de vencimento original com a nova
2. Se houver alteração e for recorrente/parcelada:
   - Busca previsões futuras relacionadas
   - Atualiza o dia de vencimento mantendo mês/ano
   - Registra logs de cada atualização

**Critérios de Busca:**
- `userId`: Mesmo usuário
- `description`: Mesma descrição
- `category`: Mesma categoria
- `amount`: Mesmo valor
- `date`: Data posterior
- `creditCardId`: Mesmo cartão (se aplicável)
