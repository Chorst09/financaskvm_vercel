# ✅ Nginx Proxy Reverso - Configurado

## Problema Identificado
- URL com porta 3000 funcionava: `http://financaskvm.72.60.195.200.sslip.io:3000/` ✅
- URL sem porta não funcionava: `http://financaskvm.72.60.195.200.sslip.io/` ❌

**Causa**: Traefik (proxy do Coolify) estava na porta 80 mas não estava roteiando corretamente para o PM2.

## Solução Implementada

### 1. Parar Traefik
```bash
docker stop coolify-proxy
```

### 2. Configurar Nginx como Proxy Reverso
Arquivo: `/etc/nginx/sites-available/financaskvm`

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name financaskvm.72.60.195.200.sslip.io;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 3. Habilitar Site
```bash
ln -s /etc/nginx/sites-available/financaskvm /etc/nginx/sites-enabled/financaskvm
```

### 4. Reiniciar Nginx
```bash
systemctl restart nginx
```

## Resultado

✅ **Ambas as URLs funcionam agora:**

1. Com porta explícita:
   ```
   http://financaskvm.72.60.195.200.sslip.io:3000/
   ```

2. Sem porta (via nginx):
   ```
   http://financaskvm.72.60.195.200.sslip.io/
   ```

## Verificação

```bash
# Teste 1: Com porta 3000
curl -o /dev/null -w "%{http_code}" http://financaskvm.72.60.195.200.sslip.io:3000/
# Resultado: 200 ✅

# Teste 2: Sem porta
curl -o /dev/null -w "%{http_code}" http://financaskvm.72.60.195.200.sslip.io/
# Resultado: 200 ✅
```

## Arquitetura Atual

```
Internet
   ↓
Nginx (porta 80)
   ↓
PM2 (porta 3000)
   ↓
Next.js Application
   ↓
PostgreSQL Database
```

## Próximos Passos (Opcional)

1. **HTTPS/SSL**: Configurar certificado Let's Encrypt
   ```bash
   certbot certonly --standalone -d financaskvm.72.60.195.200.sslip.io
   ```

2. **Reiniciar Traefik**: Se precisar do Coolify novamente
   ```bash
   docker start coolify-proxy
   ```

3. **Monitoramento**: Acompanhar logs do nginx
   ```bash
   tail -f /var/log/nginx/access.log
   ```

## Status

- ✅ Nginx configurado
- ✅ Proxy reverso funcionando
- ✅ Ambas as URLs acessíveis
- ✅ Dados carregando corretamente
- ✅ Admin menu visível

---

**Data**: 2026-02-06
**Status**: ✅ Completo
