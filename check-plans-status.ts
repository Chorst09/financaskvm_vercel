import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    const plans = await prisma.licensePlan.findMany();
    console.log('Total de planos:', plans.length);
    console.log('Planos:', JSON.stringify(plans, null, 2));
  } catch (error) {
    console.error('Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
