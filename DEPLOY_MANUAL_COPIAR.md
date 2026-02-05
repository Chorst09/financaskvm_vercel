# 🚀 Deploy Manual - Copiar e Executar

## Passo 1: Acessar o Terminal do Servidor

1. Acesse: https://www.hostinger.com.br
2. Vá para: **Servidores > srv1332404.hstgr.cloud**
3. Clique em: **Gerenciar > Terminal**

## Passo 2: Copiar o Script

Cole o comando abaixo no terminal:

```bash
cat > /root/deploy-script-kvm.sh << 'EOF'
#!/bin/bash

echo "=== DEPLOY FINANCASKVM ==="
echo ""

# Encontrar onde a aplicação está rodando
APP_DIR=$(pm2 info financaskvm 2>/dev/null | grep "cwd" | awk '{print $NF}' | head -1)

if [ -z "$APP_DIR" ]; then
    echo "❌ Não foi possível encontrar o diretório da aplicação"
    echo "Procurando manualmente..."
    
    # Procurar por package.json
    APP_DIR=$(find / -name "package.json" -path "*/financaskvm/*" -type f 2>/dev/null | head -1 | xargs dirname)
fi

if [ -z "$APP_DIR" ]; then
    echo "❌ Diretório não encontrado!"
    exit 1
fi

echo "✓ Diretório encontrado: $APP_DIR"
echo ""

cd "$APP_DIR" || exit 1

echo "1. Puxando código do GitHub..."
git pull origin main

echo ""
echo "2. Instalando dependências..."
npm install --production

echo ""
echo "3. Gerando Prisma..."
npx prisma generate

echo ""
echo "4. Construindo aplicação..."
npm run build

echo ""
echo "5. Reiniciando PM2..."
pm2 restart financaskvm

echo ""
echo "6. Aguardando inicialização..."
sleep 5

echo ""
echo "7. Verificando status..."
pm2 status

echo ""
echo "✅ Deploy concluído com sucesso!"
echo ""
echo "Acesse: http://72.60.195.200/"
EOF
```

## Passo 3: Dar Permissão de Execução

```bash
chmod +x /root/deploy-script-kvm.sh
```

## Passo 4: Executar o Deploy

```bash
bash /root/deploy-script-kvm.sh
```

## Passo 5: Aguardar Conclusão

O script levará **5-10 minutos** para:
- ✅ Puxar código do GitHub
- ✅ Instalar dependências
- ✅ Gerar Prisma
- ✅ Construir aplicação
- ✅ Reiniciar PM2

## Passo 6: Acessar a Aplicação

Após conclusão, acesse:
- **http://72.60.195.200/**
- **http://72.60.195.200:8000/**

## Credenciais de Teste

**Admin:**
- Email: `chorstconsult@gmail.com`
- Senha: `Chorst@2025`

## Troubleshooting

### Se receber erro "npm: command not found"

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
apt-get install -y nodejs
```

### Se receber erro "pm2: command not found"

```bash
npm install -g pm2
```

### Se receber erro "git: command not found"

```bash
apt-get install -y git
```

### Ver logs da aplicação

```bash
pm2 logs financaskvm
```

### Ver status do PM2

```bash
pm2 status
```

## Alternativa: Executar Comandos Manualmente

Se preferir, execute os comandos um por um:

```bash
# 1. Encontrar diretório
pm2 info financaskvm | grep cwd

# 2. Entrar no diretório (substitua pelo caminho encontrado)
cd /caminho/para/financaskvm

# 3. Puxar código
git pull origin main

# 4. Instalar dependências
npm install --production

# 5. Gerar Prisma
npx prisma generate

# 6. Construir
npm run build

# 7. Reiniciar
pm2 restart financaskvm

# 8. Verificar status
pm2 status
```
