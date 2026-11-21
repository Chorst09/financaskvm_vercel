import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const schema = readFileSync('prisma/schema.prisma');
const hash = createHash('sha256').update(schema).digest('hex');
const sql = execFileSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', 'diff', '--from-empty', '--to-schema-datamodel', 'prisma/schema.prisma', '--script'], {
  encoding: 'utf8', env: { ...process.env, DATABASE_URL: 'postgresql://build:build@127.0.0.1:5432/build' },
});
const invariants = `
-- Runtime tenancy invariants (also present in the historical tenancy migration).
ALTER TABLE "public"."users" ADD CONSTRAINT "users_family_role_check" CHECK (("familyId" IS NULL) = ("familyRole" IS NULL));
ALTER TABLE "public"."families" ADD CONSTRAINT "families_schema_name_check" CHECK ("schemaName" IS NULL OR "schemaName" ~ '^family_[0-9a-f]{32}$');
CREATE UNIQUE INDEX "users_one_family_admin_idx" ON "public"."users"("familyId") WHERE "familyRole" = 'ADMIN';
`;
writeFileSync('prisma/bootstrap/empty-database.sql', `-- Prisma schema sha256: ${hash}\n-- NEW EMPTY DATABASES ONLY. Do not apply over an existing installation.\n` + sql + invariants);
console.log('Schema completo de instalação gerado.');
