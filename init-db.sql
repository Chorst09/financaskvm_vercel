-- Inicialização do banco de dados para desenvolvimento local
-- Este script cria os schemas necessários

-- Criar schemas
CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS public;

-- Garantir que o usuário tem permissões
GRANT ALL PRIVILEGES ON SCHEMA auth TO "Chorst";
GRANT ALL PRIVILEGES ON SCHEMA public TO "Chorst";
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA auth TO "Chorst";
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO "Chorst";
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA auth TO "Chorst";
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO "Chorst";

-- Configurar search_path padrão
ALTER USER "Chorst" SET search_path = public, auth;

-- Log de inicialização
SELECT 'Database initialized successfully' as status;