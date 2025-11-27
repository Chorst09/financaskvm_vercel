import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function middleware(request: any) {
  const session = await auth();

  // Rotas públicas
  const publicRoutes = ['/auth/signin', '/auth/signup', '/'];

  // Se não tem sessão e não é rota pública, redireciona para login
  if (!session && !publicRoutes.includes(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL('/auth/signin', request.url));
  }

  // Se tem sessão e tenta acessar login/signup, redireciona para dashboard
  if (session && (request.nextUrl.pathname === '/auth/signin' || request.nextUrl.pathname === '/auth/signup')) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
