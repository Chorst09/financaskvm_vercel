#!/usr/bin/env tsx

/**
 * Production Database Seed Script
 * 
 * This script seeds the production database with test users and data.
 * Run with: npx tsx SCRIPTS/seed-production-database.ts
 * 
 * Or from the app directory:
 * cd /root/financaskvm && npx tsx SCRIPTS/seed-production-database.ts
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('');
  console.log('═══════════════════════════════════════════════════════');
  console.log('🌱 PRODUCTION DATABASE SEED');
  console.log('═══════════════════════════════════════════════════════');
  console.log('');

  try {
    // Test connection
    console.log('📋 Testing database connection...');
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Database connection successful');
    console.log('');

    // Hash password
    const hashedPassword = await bcrypt.hash('Chorst@2025', 10);

    // ============================================
    // 1. CREATE LICENSE PLANS
    // ============================================
    console.log('📋 Creating license plans...');
    
    const plans = await Promise.all([
      prisma.licensePlan.upsert({
        where: { name: 'trial' },
        update: {},
        create: {
          name: 'trial',
          displayName: 'Plano Trial',
          durationDays: 7,
          price: 0,
          isActive: true,
          features: ['Dashboard básico', 'Até 5 transações', 'Suporte por email'],
        },
      }),
      prisma.licensePlan.upsert({
        where: { name: 'basic' },
        update: {},
        create: {
          name: 'basic',
          displayName: 'Plano Básico',
          durationDays: 30,
          price: 29.90,
          isActive: true,
          features: ['Dashboard completo', 'Transações ilimitadas', 'Previsões', 'Suporte por email'],
        },
      }),
      prisma.licensePlan.upsert({
        where: { name: 'pro' },
        update: {},
        create: {
          name: 'pro',
          displayName: 'Plano Pro',
          durationDays: 30,
          price: 79.90,
          isActive: true,
          features: ['Tudo do Básico', 'Análise avançada', 'Integração Google Drive', 'Suporte prioritário'],
        },
      }),
      prisma.licensePlan.upsert({
        where: { name: 'premium' },
        update: {},
        create: {
          name: 'premium',
          displayName: 'Plano Premium',
          durationDays: 30,
          price: 149.90,
          isActive: true,
          features: ['Tudo do Pro', 'API access', 'Relatórios customizados', 'Suporte 24/7'],
        },
      }),
    ]);

    console.log(`✅ ${plans.length} license plans created`);
    console.log('');

    // ============================================
    // 2. CREATE ADMIN USER
    // ============================================
    console.log('📋 Creating admin user...');
    
    const adminUser = await prisma.user.upsert({
      where: { email: 'chorstconsult@gmail.com' },
      update: {
        role: 'admin',
        status: 'active',
        password: hashedPassword,
      },
      create: {
        id: 'chorst_admin_001',
        email: 'chorstconsult@gmail.com',
        name: 'Chorst Admin',
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        emailVerified: new Date(),
        licenseStatus: 'active',
        licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    });

    console.log(`✅ Admin user created: ${adminUser.email}`);
    console.log('');

    // ============================================
    // 3. CREATE TEST USER
    // ============================================
    console.log('📋 Creating test user...');
    
    const testUser = await prisma.user.upsert({
      where: { email: 'teste@financaskvm.com' },
      update: {
        role: 'user',
        status: 'active',
        password: hashedPassword,
      },
      create: {
        email: 'teste@financaskvm.com',
        name: 'Usuário Teste',
        password: hashedPassword,
        role: 'user',
        status: 'active',
        emailVerified: new Date(),
        licenseStatus: 'trial',
        trialEndsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    console.log(`✅ Test user created: ${testUser.email}`);
    console.log('');

    // ============================================
    // 4. VERIFY USERS
    // ============================================
    console.log('📋 Verifying users in database...');
    
    const userCount = await prisma.user.count();
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
      },
    });

    console.log(`✅ Total users: ${userCount}`);
    console.log('');
    console.log('📝 Users:');
    users.forEach((user) => {
      console.log(`   • ${user.email} (${user.role}) - ${user.status}`);
    });
    console.log('');

    // ============================================
    // SUCCESS
    // ============================================
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ SEED COMPLETED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');
    console.log('📝 TEST CREDENTIALS:');
    console.log('');
    console.log('   👤 ADMIN:');
    console.log('      Email: chorstconsult@gmail.com');
    console.log('      Password: Chorst@2025');
    console.log('');
    console.log('   👤 TEST USER:');
    console.log('      Email: teste@financaskvm.com');
    console.log('      Password: Chorst@2025');
    console.log('');
    console.log('🌐 Access URL:');
    console.log('   http://financaskvm.72.60.195.200.sslip.io:3000/auth/signin');
    console.log('');

  } catch (error) {
    console.error('');
    console.error('❌ ERROR DURING SEED:');
    console.error('');
    if (error instanceof Error) {
      console.error(`   ${error.message}`);
      if (error.stack) {
        console.error('');
        console.error('Stack trace:');
        console.error(error.stack);
      }
    } else {
      console.error(error);
    }
    console.error('');
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
