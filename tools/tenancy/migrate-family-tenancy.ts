import { centralPrisma } from '../../src/lib/prisma';
import { migrateLegacyFamily } from '../../src/lib/tenancy/migrate-legacy';

async function main() {
  const [familyId, adminId, confirmation] = process.argv.slice(2);
  if (!familyId || !adminId || confirmation !== '--backup-confirmed') {
    throw new Error('Uso: tsx tools/tenancy/migrate-family-tenancy.ts FAMILY_ID ADMIN_USER_ID --backup-confirmed (com escritas da aplicação pausadas)');
  }
  console.log(await migrateLegacyFamily(familyId, adminId));
}
main().catch(error => { console.error(error); process.exitCode = 1; })
  .finally(() => centralPrisma.$disconnect());
