-- Criar tabela de configurações do aplicativo
CREATE TABLE IF NOT EXISTS "AppSettings" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
  "appName" TEXT NOT NULL DEFAULT 'Finanças Zen',
  "appLogo" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Inserir configuração padrão
INSERT INTO "AppSettings" ("id", "appName", "appLogo")
VALUES ('default', 'Finanças Zen', NULL)
ON CONFLICT ("id") DO NOTHING;
