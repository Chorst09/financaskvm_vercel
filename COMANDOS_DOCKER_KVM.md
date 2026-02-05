# Comandos para Executar no Container Docker (KVM)

## 1. Primeiro, vamos localizar os containers

```bash
# Ver todos os containers rodando
docker ps

# Procurar especificamente pelo container da aplicação
docker ps | grep financaskvm
```

## 2. Identificar o container da aplicação

O container da aplicação deve ter um nome similar a:
- `xookowgkgwwgws4ocwg0gc0k-*` (padrão do Coolify)
- Ou conter "financaskvm" no nome

## 3. Executar comandos dentro do container

### Método 1: Executar script diretamente
```bash
# Substitua CONTAINER_ID pelo ID real do container
CONTAINER_ID=$(docker ps | grep financaskvm | awk '{print $1}' | head -1)

# Verificar se encontrou o container
echo "Container ID: $CONTAINER_ID"

# Executar comando dentro do container
docker exec -it $CONTAINER_ID npx tsx SCRIPTS/make-carlos-admin.ts
```

### Método 2: Entrar no container e executar
```bash
# Entrar no container
docker exec -it $CONTAINER_ID bash

# Dentro do container, executar:
npx tsx SCRIPTS/make-carlos-admin.ts
```

## 4. Se não conseguir encontrar o container

### Verificar todos os containers:
```bash
docker ps -a
```

### Verificar logs do Coolify:
```bash
docker logs $(docker ps | grep coolify | awk '{print $1}')
```

## 5. Alternativa: Executar via Coolify

1. Acesse o painel do Coolify: `http://72.60.195.200:8000`
2. Vá para o projeto financaskvm
3. Clique em "Terminal" ou "Console"
4. Execute os comandos lá

## 6. Alternativa: Conectar diretamente ao PostgreSQL

```bash
# Encontrar container do PostgreSQL
docker ps | grep postgres

# Conectar ao PostgreSQL
docker exec -it postgresql-database-skg0ocw4oko04gk888cws4g0 psql -U postgres

# Dentro do PostgreSQL, executar SQL diretamente:
```

```sql
-- Verificar usuários existentes
SELECT email, name, role, status FROM public.users;

-- Atualizar carloshjlg@gmail.com para admin
UPDATE public.users 
SET role = 'admin', status = 'active', "licenseStatus" = 'premium'
WHERE email = 'carloshjlg@gmail.com';

-- Verificar se foi atualizado
SELECT email, name, role, status, "licenseStatus" FROM public.users WHERE email = 'carloshjlg@gmail.com';

-- Sair do PostgreSQL
\q
```

## 7. Criar usuário chorstconsult@gmail.com via SQL

```sql
-- Primeiro, gerar hash da senha (você pode usar um site online para bcrypt)
-- Hash para "Chorst@2025": $2a$12$exemplo...

INSERT INTO public.users (
  id, email, name, password, role, status, "licenseStatus", 
  "licenseExpiry", "trialEndsAt", "googleDriveConnected", 
  "createdAt", "updatedAt"
) VALUES (
  gen_random_uuid()::text,
  'chorstconsult@gmail.com',
  'Chorst Consulting',
  '$2a$12$K8n2mP9qR5tW8yE3uI7oA1sD6fG9hJ2kL5nQ8rT1vY4z.hash.here',
  'admin',
  'active',
  'premium',
  NOW() + INTERVAL '1 year',
  NOW() + INTERVAL '1 year',
  false,
  NOW(),
  NOW()
);
```