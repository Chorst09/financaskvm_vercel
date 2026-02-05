# 🔍 Descobrir Diretório da Aplicação

## Passo 1: Executar Comando de Descoberta

No terminal do servidor, execute:

```bash
pm2 info financaskvm
```

Procure pela linha que diz **"cwd"** (current working directory). Exemplo:

```
cwd                 : /root/financaskvm
```

## Passo 2: Se PM2 Não Mostrar

Execute:

```bash
ps aux | grep -E "node|next" | grep -v grep
```

Procure pelo caminho da aplicação. Exemplo:

```
root     46475  0.2  2.3 12247452 193920 ?     Sl   16:21   0:02 next-server (v16.0.7)
```

## Passo 3: Procurar Manualmente

```bash
find / -name "package.json" -type f 2>/dev/null | head -20
```

Procure por um que contenha "financas" ou "app".

## Passo 4: Listar Diretórios Comuns

```bash
ls -la /root/
ls -la /var/www/
ls -la /home/
```

## Exemplo de Diretórios Possíveis

- `/root/financaskvm`
- `/var/www/financaskvm`
- `/home/financaskvm`
- `/opt/financaskvm`
- `/srv/financaskvm`

## Passo 5: Após Encontrar o Diretório

Substitua `/caminho/para/financaskvm` no script abaixo:

```bash
cat > /root/deploy.sh << 'EOF'
#!/bin/bash

APP_DIR="/caminho/para/financaskvm"  # ← SUBSTITUA AQUI

cd "$APP_DIR" || exit 1

echo "1. Puxando código..."
git pull origin main

echo "2. Instalando dependências..."
npm install --production

echo "3. Gerando Prisma..."
npx prisma generate

echo "4. Construindo..."
npm run build

echo "5. Reiniciando PM2..."
pm2 restart financaskvm

sleep 5

echo "✅ Deploy concluído!"
pm2 status
EOF

chmod +x /root/deploy.sh
bash /root/deploy.sh
```

## Exemplo Real

Se o diretório for `/root/financaskvm`:

```bash
cat > /root/deploy.sh << 'EOF'
#!/bin/bash

APP_DIR="/root/financaskvm"

cd "$APP_DIR" || exit 1

echo "1. Puxando código..."
git pull origin main

echo "2. Instalando dependências..."
npm install --production

echo "3. Gerando Prisma..."
npx prisma generate

echo "4. Construindo..."
npm run build

echo "5. Reiniciando PM2..."
pm2 restart financaskvm

sleep 5

echo "✅ Deploy concluído!"
pm2 status
EOF

chmod +x /root/deploy.sh
bash /root/deploy.sh
```

## Dúvidas?

Se não conseguir encontrar, execute no terminal:

```bash
pm2 info financaskvm | grep cwd
```

E compartilhe o resultado.
