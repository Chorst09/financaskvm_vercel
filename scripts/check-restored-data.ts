#!/usr/bin/env tsx

import { prisma } from '../src/lib/prisma.ts';

async function check() {
  const accounts = await prisma.bankAccount.findMany();
  console.log('💰 Contas bancárias:', accounts.length);
  accounts.forEach(a => console.log(`  - ${a.name}`));

  const cards = await prisma.creditCard.findMany();
  console.log('\n💳 Cartões:', cards.length);
  cards.forEach(c => console.log(`  - ${c.name}`));

  const transactions = await prisma.transaction.findMany();
  console.log('\n💸 Transações:', transactions.length);

  const vehicles = await prisma.vehicle.findMany();
  console.log('\n🚗 Veículos:', vehicles.length);
  vehicles.forEach(v => console.log(`  - ${v.name}`));
}

check().then(() => process.exit(0));
