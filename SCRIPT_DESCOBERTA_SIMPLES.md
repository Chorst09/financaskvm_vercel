# 🔍 Script Simples de Descoberta

## Execute no Terminal do Servidor:

```bash
pm2 info financaskvm | grep cwd
```

**Copie o resultado e compartilhe comigo.**

Exemplo de resultado esperado:
```
cwd                 : /root/financaskvm
```

---

## Alternativa: Se PM2 Não Funcionar

```bash
ps aux | grep "next-server" | grep -v grep
```

Procure pelo caminho no resultado.

---

## Alternativa 2: Procurar Arquivo

```bash
find / -name "package.json" -path "*financas*" 2>/dev/null
```

---

## Após Encontrar o Caminho

Compartilhe comigo o resultado e vou criar um script customizado para você.

Exemplo:
- Se for `/root/financaskvm`
- Se for `/var/www/financaskvm`
- Se for outro caminho
