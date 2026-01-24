# 🚀 Guia Rápido - Porta 3003

## ⚠️ IMPORTANTE

Seu sistema está rodando na **porta 3003**, não na 3000!

Todos os links devem usar: `http://localhost:3003`

---

## 🎯 Solução do Backup Vazio

### 1. Diagnóstico Rápido

```bash
npx tsx SCRIPTS/quick-check.ts
```

**Resultado esperado:**
```
⚠️  NENHUMA SESSÃO ATIVA!
💡 Faça login em: http://localhost:3003
```

---

### 2. Fazer Login

1. Abra: **http://localhost:3003**
2. Login: **chorstconsult@gmail.com**
3. Aguarde o dashboard carregar

---

### 3. Verificar Sessão

Execute novamente:

```bash
npx tsx SCRIPTS/quick-check.ts
```

**Agora deve mostrar:**
```
✅ 1 sessão(ões) ativa(s)
   - chorstconsult@gmail.com
✅ TUDO CERTO!
```

---

### 4. Testar Backup

Abra: **http://localhost:3003/test-database-backup.html**

1. Clique em **"🔐 Verificar Sessão"**
   - Deve mostrar: chorstconsult@gmail.com

2. Clique em **"📥 Testar Exportação"**
   - Deve mostrar: 346 itens

3. Clique em **"💾 Baixar Backup"**
   - Arquivo deve ter > 50 KB

---

## ✅ Pronto!

Se você viu:
- ✅ Sessão ativa com chorstconsult@gmail.com
- ✅ 346 itens no backup
- ✅ Arquivo baixado > 50 KB

**O backup está funcionando!** 🎉

---

## 🔗 Links Corretos (Porta 3003)

- Dashboard: http://localhost:3003
- Teste de Backup: http://localhost:3003/test-database-backup.html
- Teste de Veículos: http://localhost:3003/test-create-vehicle.html
- Teste de Foto: http://localhost:3003/test-vehicle-photo-upload.html

---

## 📞 Ainda com Problema?

Execute e compartilhe:

```bash
npx tsx SCRIPTS/quick-check.ts
```

E me envie:
1. Saída do comando acima
2. Screenshot da página de teste
3. Console do navegador (F12)

---

**Criado em:** 23/01/2026  
**Porta:** 3003 (não 3000!)
