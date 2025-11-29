import { NextResponse } from 'next/server';

// Esta rota é um redirect para o NextAuth
// O NextAuth gerencia a autenticação via /api/auth/[...nextauth]
export async function GET() {
  return NextResponse.redirect(new URL('/api/auth/signin', process.env.NEXTAUTH_URL || 'http://localhost:3000'));
}

export async function POST() {
  return NextResponse.redirect(new URL('/api/auth/signin', process.env.NEXTAUTH_URL || 'http://localhost:3000'));
}
