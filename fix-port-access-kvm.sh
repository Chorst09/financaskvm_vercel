#!/bin/bash

echo "=== CORRIGINDO ACESSO À PORTA 80 ==="

ssh -i ~/.ssh/id_rsa root@72.60.195.200 << 'EOFSCRIPT'

echo "1. Verificando containers Docker..."
docker ps

echo ""
echo "2. Verificando qual container está usando porta 80..."
docker ps --format "table {{.ID}}\t{{.Names}}\t{{.Ports}}"

echo ""
echo "3. Parando Nginx (conflita com Docker)..."
systemctl stop nginx
systemctl disable nginx

echo ""
echo "4. Verificando se há um container com proxy reverso..."
docker inspect $(docker ps -q) 2>/dev/null | grep -A 5 "80" || echo "Nenhum container com porta 80 encontrado"

echo ""
echo "5. Opção 1: Se há um container rodando, vamos verificar..."
echo "Containers ativos:"
docker ps --format "{{.ID}} - {{.Names}} - {{.Ports}}"

echo ""
echo "6. Verificando se a aplicação Next.js está acessível na porta 3000..."
curl -s http://localhost:3000/ | head -20

echo ""
echo "7. Testando acesso via IP:3000..."
echo "Tente acessar: http://72.60.195.200:3000/"

echo ""
echo "8. Se há um container Docker com proxy, vamos criar um novo container Nginx..."
echo "Removendo container Nginx antigo se existir..."
docker rm -f nginx-proxy 2>/dev/null || true

echo ""
echo "9. Criando novo container Nginx como proxy reverso..."
docker run -d \
  --name nginx-proxy \
  --restart always \
  -p 80:80 \
  -p 8000:8000 \
  -v /etc/nginx/conf.d:/etc/nginx/conf.d \
  nginx:latest

echo ""
echo "10. Criando configuração Nginx dentro do container..."
docker exec nginx-proxy bash << 'EOFNGINX'
cat > /etc/nginx/conf.d/default.conf << 'EOFCONF'
upstream nextjs {
    server host.docker.internal:3000;
}

server {
    listen 80;
    listen 8000;
    server_name _;

    location / {
        proxy_pass http://nextjs;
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
EOFCONF

nginx -s reload
EOFNGINX

echo ""
echo "11. Verificando status..."
docker ps | grep nginx

echo ""
echo "✅ Configuração concluída!"
echo "Acesse: http://72.60.195.200/"
echo "Ou: http://72.60.195.200:8000/"

EOFSCRIPT
