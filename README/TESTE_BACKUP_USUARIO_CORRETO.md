# 🎯 Teste de Backup - Guia Rápido

## ⚠️ IMPORTANTE: Use o Usuário Correto!

Você tem 3 contas no sistema:

- ✅ **chorstconsult@gmail.com** → 346 itens (USE ESTA!)
- ⚪ **gabrielchorst@gmail.com** → 0 itens (vazia)
- ⚪ **jaime.grauso@outlook.com** → 0 itens (vazia)

**O backup só funciona se você estiver logado com chorstconsult@gmail.com!**

## 🚀 Passo a Passo

### 1. Inicie o Servidor

```bash
npm run dev
```

Aguarde aparecer: `✓ Ready in X ms`

### 2. Faça Login

1. Abra: http://localhost:3000
2. Faça login com: **chorstconsult@gmail.com**
3. Aguarde o dashboard carregar

### 3. Abra a Página de Teste

Abra em uma nova aba: http://localhost:3000/test-database-backup.html

### 4. Verifique o Usuário

Clique no botão: **🔐 Verificar Sessão**

**Resultado esperado:**
```
✅ Sessão ativa: chorstconsult@gmail.com
👤 User ID: cmkrbddme0000uszr3dhih381
✅ Usuário correto! Este usuário tem 346 itens de dados.
```

**Se aparecer outro email:**
1. Faça logout
2. Faça login com **chorstconsult@gmail.com**
3. Tente novamente

### 5. Teste o Backup

Clique no botão: **📥 Testar Exportação de Backup**

**Resultado esperado:**
```
✅ Backup exportado com sucesso!
📊 Total de Itens: 346
```

### 6. Baixe o Backup

Clique no botão: **💾 Baixar Backup Completo**

**Resultado esperado:**
- Arquivo baixado: `financas-zen-backup-2026-01-23-XX-XX-XX.json`
- Tamanho: > 50 KB (aproximadamente 60-80 KB)

### 7. Verifique o Arquivo

Abra o arquivo baixado em um editor de texto.

**Deve conter:**
```json
{
  "metadata": {
    "exportDate": "2026-01-23...",
    "userId": "cmkrbddme0000uszr3dhih381",
    "userEmail": "chorstconsult@gmail.com",
    "version": "3.0"
  },
  "stats": {
    "bankAccounts": 2,
    "creditCards": 3,
    "vehicles": 2,
    "transactions": 48,
    "forecasts": 291,
    ...
  },
  "transactions": [ ... ],
  "bankAccounts": [ ... ],
  ...
}
```

## ✅ Sucesso!

Se você viu:
- ✅ Sessão com chorstconsult@gmail.com
- ✅ Total de 346 itens
- ✅ Arquivo > 50 KB
- ✅ JSON com dados

**O backup está funcionando perfeitamente!** 🎉

## ❌ Problemas?

### Problema: "Nenhuma sessão ativa"

**Solução:**
1. Faça login em: http://localhost:3000
2. Aguarde o dashboard carregar
3. Tente novamente

### Problema: "Total de itens: 0"

**Solução:**
1. Verifique qual email está logado
2. Se não for **chorstconsult@gmail.com**, faça logout
3. Faça login com o email correto
4. Tente novamente

### Problema: "Arquivo muito pequeno (< 1 KB)"

**Solução:**
1. Abra o Console (F12)
2. Veja se há erros em vermelho
3. Copie os erros e compartilhe comigo

### Problema: "Erro 401 - Não autenticado"

**Solução:**
1. Recarregue a página (F5)
2. Faça login novamente
3. Tente novamente

## 📊 Logs para Compartilhar

Se ainda não funcionar, compartilhe:

### Console do Navegador (F12)

```
[Cole aqui os logs do console]
```

### Console do Servidor (Terminal)

```
[Cole aqui os logs do terminal]
```

### Informações do Arquivo

```
Nome: ___
Tamanho: ___ KB
Primeiras linhas: ___
```

## 🔍 Scripts de Diagnóstico

Se precisar investigar mais:

```bash
# Ver todos os usuários e seus dados
npx tsx SCRIPTS/check-user-ids.ts

# Ver quem está logado
npx tsx SCRIPTS/check-session-user.ts
```

---

**Criado em:** 23/01/2026  
**Objetivo:** Testar backup com o usuário correto
