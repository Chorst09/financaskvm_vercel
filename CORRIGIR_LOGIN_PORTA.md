# 🔧 CORREÇÃO DO LOGIN - PROBLEMA DA PORTA

## ❌ O Problema

Você está acessando: `http://72.60.195.200/auth/signin` (sem porta)
Mas a aplicação roda em: `http://72.60.195.200:3000` (porta 3000)

O NextAuth precisa que a URL seja EXATAMENTE igual ao `NEXTAUTH_URL` configurado.

---

## ✅ SOLUÇÃO RÁPIDA

### Opção 1: Acessar com a porta 3000 (MAIS RÁPIDO)

Simplesmente acesse:
```
http://72.60.195.200:3000
```

Credenciais:
- Email: `admin@financaszen.com`
- Senha: `Admin@123`

---

### Opção 2: Configurar Nginx para remover a porta (RECOMENDADO)

Execute no servidor KVM:

```bash
ssh root@72.60.195.200
```

Depois execute este comando único:

```bash
cat > /etc/nginx/conf.d/financaskvm.conf << 'EOF'
server {
    listen 80;
    server_name 72.60.195.200;
    
    location / {
        proxy_pass http://127.0.0.1:3000;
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
EOF

nginx -t && systemctl reload nginx && \
sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL=http://72.60.195.200|' /root/financaskvm/.env.production && \
cd /root/financaskvm && pm2 restart financaskvm && \
echo "✅ PRONTO! Agora acesse: http://72.60.195.200"
```

Depois acesse:
```
http://72.60.195.200
```

---

## 🔍 Verificar se funcionou

No servidor, execute:

```bash
# Ver configuração atual
grep NEXTAUTH_URL /root/financaskvm/.env.production

# Ver status da aplicação
pm2 list

# Testar conexão local
curl -I http://127.0.0.1:3000
```

---

## 📝 Resumo

O problema é simples: você precisa acessar a URL EXATA que está no `NEXTAUTH_URL`.

Escolha uma das opções:
1. ✅ Acesse `http://72.60.195.200:3000` (funciona agora)
2. ✅ Configure Nginx e acesse `http://72.60.195.200` (melhor para produção)

---

## 🆘 Se ainda não funcionar

Execute no servidor:

```bash
cd /root/financaskvm
pm2 logs financaskvm --lines 50
```

E me envie os logs para eu ver o erro exato.
