# 🔍 Instruções para Debug

## Passo 1: Fazer Login
1. Acesse: http://financaskvm.72.60.195.200.sslip.io/auth/signin
2. Faça login com:
   - Email: `chorstconsult@gmail.com`
   - Senha: `Chorst@2025`
3. Aguarde o redirecionamento

## Passo 2: Ver os Logs
Execute este comando para ver os logs:

```bash
./ver-logs.sh
```

Ou manualmente:

```bash
ssh root@72.60.195.200 "pm2 logs financaskvm --lines 100 --nostream"
```

## Passo 3: Procure por estas linhas nos logs

### Se o login funcionou:
```
[CREDENTIALS] Login successful, returning user: { id: '...', email: 'chorstconsult@gmail.com', name: 'Chorst Admin' }
```

### Se o JWT callback foi chamado:
```
[JWT] Token callback: { hasUser: true, userId: '...', userEmail: 'chorstconsult@gmail.com', tokenId: undefined, trigger: 'signIn' }
```

### Se o role foi buscado:
```
[JWT] Fetching user from database with ID: ...
[JWT] User found in database: { role: 'admin', status: 'active' }
```

---

## O que Procurar

1. **Verifique se `[CREDENTIALS]` aparece** - Significa que o login foi bem-sucedido
2. **Verifique se `[JWT]` aparece** - Significa que o callback JWT foi chamado
3. **Verifique se `role: 'admin'` aparece** - Significa que o role foi encontrado no banco

---

## Se Não Funcionar

Se você não ver esses logs, pode ser que:
1. Os logs estejam em outro lugar
2. O console.log não esteja sendo capturado pelo PM2
3. Há um erro antes de chegar nesses pontos

Nesse caso, execute:

```bash
ssh root@72.60.195.200 "pm2 logs financaskvm --err"
```

Para ver os erros.

---

**Próximo passo**: Execute `./ver-logs.sh` após fazer login e me mostre o resultado.
