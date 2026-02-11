# Dockerfile para FinançasKVM

# ---- Builder Stage ----
FROM node:20-alpine AS builder
LABEL stage=builder

# Instalar dependências necessárias para o build (incluindo as para compilar pacotes nativos)
RUN apk add --no-cache libc6-compat openssl python3 make g++

WORKDIR /app

# Copiar arquivos de dependências
COPY package*.json ./

# Instalar TODAS as dependências (incluindo dev) para o build
RUN npm ci --legacy-peer-deps

# Copiar schema do Prisma
COPY prisma ./prisma/

# Copiar o resto do código fonte
# Use .dockerignore para evitar copiar arquivos desnecessários
COPY . .

# Build da aplicação
# O build já executa prisma generate, conforme package.json
RUN npm run build

# ---- Pruning Stage ----
# Remove devDependencies para a imagem final
FROM node:20-alpine AS pruner
LABEL stage=pruner

WORKDIR /app
COPY --from=builder /app/package*.json ./
RUN npm prune --production


# ---- Runner Stage ----
FROM node:20-alpine AS runner

RUN apk add --no-cache libc6-compat openssl

# Criar um usuário não-root para segurança
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

WORKDIR /app

# Copiar apenas o necessário do builder e pruner
COPY --from=pruner /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
# O schema do Prisma é necessário para o Prisma Client em runtime
COPY --from=builder /app/prisma ./prisma

# Expor porta
EXPOSE 3000

# Variável de ambiente para produção
ENV NODE_ENV=production
ENV PORT=3000

# Comando para iniciar
# O usuário 'appuser' não tem permissão para portas < 1024
CMD ["npm", "start"]
