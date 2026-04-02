import { NextResponse } from 'next/server';

export async function GET() {
  const envCheck = {
    NEXTAUTH_SECRET: !!process.env.NEXTAUTH_SECRET,
    NEXTAUTH_URL: !!process.env.NEXTAUTH_URL,
    CLOUDFLARE_D1_API_TOKEN: !!process.env.CLOUDFLARE_D1_API_TOKEN,
    CLOUDFLARE_ACCOUNT_ID: !!process.env.CLOUDFLARE_ACCOUNT_ID,
    CLOUDFLARE_D1_DATABASE_ID: !!process.env.CLOUDFLARE_D1_DATABASE_ID,
    NODE_ENV: process.env.NODE_ENV,
  };

  return NextResponse.json(envCheck);
}
