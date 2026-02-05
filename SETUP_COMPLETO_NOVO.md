# 🚀 Setup Completo - Novo Projeto

## Situação Atual
- PM2 não está instalado
- Aplicação não está rodando
- Coolify não consegue fazer deploy via SSH

## Solução: Setup Completo do Zero

### Passo 1: Instalar Node.js e PM2

No terminal do servidor:

```bash
# Instalar Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
apt-get install -y nodejs

# Instalar PM2 globalmente
npm install -g pm2

# Verificar instalação
node --version
npm --version
pm2 --version
```

### Passo 2: Clonar Repositório

```bash
cd /root
git clone git@github.com:Chorst09/financaskvm.git
cd financaskvm
```

### Passo 3: Instalar Dependências

```bash
npm install --production
```

### Passo 4: Configurar Variáveis de Ambiente

```bash
cat > .env.production << 'EOF'
DATABASE_URL="postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres"
NEXTAUTH_SECRET="K8n2mP9qR5tW8yE3uI7oA1sD6fG9hJ2kL5nQ8rT1vY4z"
NEXTAUTH_URL=http://72.60.195.200
GOOGLE_CLIENT_ID="207042846897-fjn2at00nh2kduv7d4dm83elmevu9qor.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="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"
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E"
NEXT_PUBLIC_GOOGLE_API_KEY="AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E"
RESEND_API_KEY=re_8ugSc1yA_AYHdu6M8RbmVH7Lwo4eBCzRR
MERCADOPAGO_ACCESS_TOKEN=TEST-295373260675697-121217-6e2dd435f6708fc53d0de81b5627652a-606002420
MERCADOPAGO_PUBLIC_KEY=TEST-ea423066-0567-48a7-800c-f1a39833ce5e
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=TEST-ea423066-0567-48a7-800c-f1a39833ce5e
MERCADOPAGO_WEBHOOK_SECRET=7f849639b88ad93f64d497913132b4dd58112fbc1d942821c701be74a25b8774
EOF
```

### Passo 5: Gerar Prisma e Build

```bash
npx prisma generate
npm run build
```

### Passo 6: Iniciar com PM2

```bash
pm2 start npm --name "financaskvm" -- start
pm2 save
pm2 startup
```

### Passo 7: Verificar Status

```bash
pm2 status
pm2 logs financaskvm
```

### Passo 8: Acessar Aplicação

- http://72.60.195.200/
- http://72.60.195.200:8000/

---

## Script Automático

Se preferir, execute tudo de uma vez:

```bash
cat > /root/setup-completo.sh << 'EOFSCRIPT'
#!/bin/bash

echo "=== SETUP COMPLETO ==="

# 1. Instalar Node.js
echo "1. Instalando Node.js..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
apt-get install -y nodejs

# 2. Instalar PM2
echo "2. Instalando PM2..."
npm install -g pm2

# 3. Clonar repositório
echo "3. Clonando repositório..."
cd /root
rm -rf financaskvm
git clone git@github.com:Chorst09/financaskvm.git
cd financaskvm

# 4. Instalar dependências
echo "4. Instalando dependências..."
npm install --production

# 5. Configurar .env
echo "5. Configurando variáveis de ambiente..."
cat > .env.production << 'EOF'
DATABASE_URL="postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres"
NEXTAUTH_SECRET="K8n2mP9qR5tW8yE3uI7oA1sD6fG9hJ2kL5nQ8rT1vY4z"
NEXTAUTH_URL=http://72.60.195.200
GOOGLE_CLIENT_ID="207042846897-fjn2at00nh2kduv7d4dm83elmevu9qor.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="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"
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E"
NEXT_PUBLIC_GOOGLE_API_KEY="AIzaSyDCMHsY1qehPouxgEL_lH-JZPml5leBQ8E"
RESEND_API_KEY=re_8ugSc1yA_AYHdu6M8RbmVH7Lwo4eBCzRR
MERCADOPAGO_ACCESS_TOKEN=TEST-295373260675697-121217-6e2dd435f6708fc53d0de81b5627652a-606002420
MERCADOPAGO_PUBLIC_KEY=TEST-ea423066-0567-48a7-800c-f1a39833ce5e
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=TEST-ea423066-0567-48a7-800c-f1a39833ce5e
MERCADOPAGO_WEBHOOK_SECRET=7f849639b88ad93f64d497913132b4dd58112fbc1d942821c701be74a25b8774
EOF

# 6. Gerar Prisma e Build
echo "6. Gerando Prisma..."
npx prisma generate

echo "7. Construindo aplicação..."
npm run build

# 8. Iniciar PM2
echo "8. Iniciando PM2..."
pm2 start npm --name "financaskvm" -- start
pm2 save
pm2 startup

echo ""
echo "✅ Setup concluído!"
echo ""
echo "Status:"
pm2 status

echo ""
echo "Acesse: http://72.60.195.200/"
EOFSCRIPT

chmod +x /root/setup-completo.sh
bash /root/setup-completo.sh
```

---

## Próximos Passos

1. Execute o script automático acima
2. Aguarde 10-15 minutos
3. Acesse http://72.60.195.200/

Quer que eu execute o script automático?
