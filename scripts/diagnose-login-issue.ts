#!/usr/bin/env tsx

/**
 * Diagnose Login Issue Script
 * 
 * This script checks:
 * 1. Database connection
 * 2. Users in database
 * 3. Password hashing
 * 4. NextAuth configuration
 * 
 * Run with: npx tsx SCRIPTS/diagnose-login-issue.ts
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('');
  console.log('═══════════════════════════════════════════════════════');
  console.log('🔍 LOGIN ISSUE DIAGNOSTIC');
  console.log('═══════════════════════════════════════════════════════');
  console.log('');

  try {
    // ============================================
    // 1. TEST DATABASE CONNECTION
    // ============================================
    console.log('📋 STEP 1: Testing Database Connection');
    console.log('───────────────────────────────────────');
    
    try {
      await prisma.$queryRaw`SELECT 1`;
      console.log('✅ Database connection successful');
    } catch (error) {
      console.error('❌ Database connection failed');
      if (error instanceof Error) {
        console.error(`   Error: ${error.message}`);
      }
      process.exit(1);
    }
    console.log('');

    // ============================================
    // 2. CHECK USERS IN DATABASE
    // ============================================
    console.log('📋 STEP 2: Checking Users in Database');
    console.log('──────────────────────────────────────');
    
    const userCount = await prisma.user.count();
    console.log(`📊 Total users in database: ${userCount}`);
    console.log('');

    if (userCount === 0) {
      console.log('⚠️  NO USERS FOUND IN DATABASE!');
      console.log('');
      console.log('🔧 To fix this, run:');
      console.log('   cd /root/financaskvm');
      console.log('   npx prisma db seed');
      console.log('');
      process.exit(1);
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        password: true,
      },
    });

    console.log('📝 Users in database:');
    users.forEach((user) => {
      const hasPassword = !!user.password;
      const passwordPreview = user.password ? user.password.substring(0, 20) + '...' : 'NO PASSWORD';
      console.log(`   • ${user.email}`);
      console.log(`     - ID: ${user.id}`);
      console.log(`     - Name: ${user.name}`);
      console.log(`     - Role: ${user.role}`);
      console.log(`     - Status: ${user.status}`);
      console.log(`     - Password: ${hasPassword ? '✅ SET' : '❌ NOT SET'} (${passwordPreview})`);
      console.log('');
    });

    // ============================================
    // 3. TEST PASSWORD HASHING
    // ============================================
    console.log('📋 STEP 3: Testing Password Hashing');
    console.log('────────────────────────────────────');
    
    const testPassword = 'Chorst@2025';
    console.log(`Testing password: "${testPassword}"`);
    console.log('');

    // Hash the test password
    const hashedPassword = await bcrypt.hash(testPassword, 10);
    console.log(`Hashed password: ${hashedPassword}`);
    console.log('');

    // Test comparison with itself
    const matchesSelf = await bcrypt.compare(testPassword, hashedPassword);
    console.log(`✅ Password matches its own hash: ${matchesSelf}`);
    console.log('');

    // Test comparison with users in database
    console.log('Testing password against users in database:');
    for (const user of users) {
      if (user.password) {
        const matches = await bcrypt.compare(testPassword, user.password);
        console.log(`   • ${user.email}: ${matches ? '✅ MATCHES' : '❌ DOES NOT MATCH'}`);
      } else {
        console.log(`   • ${user.email}: ❌ NO PASSWORD SET`);
      }
    }
    console.log('');

    // ============================================
    // 4. CHECK NEXTAUTH CONFIGURATION
    // ============================================
    console.log('📋 STEP 4: Checking NextAuth Configuration');
    console.log('──────────────────────────────────────────');
    
    const nextAuthUrl = process.env.NEXTAUTH_URL;
    const nextAuthSecret = process.env.NEXTAUTH_SECRET;
    const databaseUrl = process.env.DATABASE_URL;

    console.log(`NEXTAUTH_URL: ${nextAuthUrl ? '✅ SET' : '❌ NOT SET'}`);
    if (nextAuthUrl) {
      console.log(`   Value: ${nextAuthUrl}`);
    }
    console.log('');

    console.log(`NEXTAUTH_SECRET: ${nextAuthSecret ? '✅ SET' : '❌ NOT SET'}`);
    if (nextAuthSecret) {
      console.log(`   Length: ${nextAuthSecret.length} characters`);
    }
    console.log('');

    console.log(`DATABASE_URL: ${databaseUrl ? '✅ SET' : '❌ NOT SET'}`);
    if (databaseUrl) {
      // Mask the password
      const maskedUrl = databaseUrl.replace(/:[^@]*@/, ':[MASKED]@');
      console.log(`   Value: ${maskedUrl}`);
    }
    console.log('');

    // ============================================
    // 5. RECOMMENDATIONS
    // ============================================
    console.log('📋 STEP 5: Recommendations');
    console.log('──────────────────────────');
    console.log('');

    const issues: string[] = [];

    if (userCount === 0) {
      issues.push('No users in database - run: npx prisma db seed');
    }

    const usersWithoutPassword = users.filter(u => !u.password);
    if (usersWithoutPassword.length > 0) {
      issues.push(`${usersWithoutPassword.length} user(s) without password - need to reset password`);
    }

    if (!nextAuthUrl) {
      issues.push('NEXTAUTH_URL not set in environment');
    }

    if (!nextAuthSecret) {
      issues.push('NEXTAUTH_SECRET not set in environment');
    }

    if (issues.length === 0) {
      console.log('✅ All checks passed! The system should be working.');
      console.log('');
      console.log('If login is still failing:');
      console.log('1. Check browser console for errors');
      console.log('2. Check server logs: pm2 logs financaskvm');
      console.log('3. Verify NEXTAUTH_URL matches your domain');
      console.log('4. Clear browser cookies and try again');
    } else {
      console.log('⚠️  Issues found:');
      issues.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue}`);
      });
    }

    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ DIAGNOSTIC COMPLETE');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');

  } catch (error) {
    console.error('');
    console.error('❌ ERROR DURING DIAGNOSTIC:');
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
