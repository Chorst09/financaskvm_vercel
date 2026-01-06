import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  // Pular middleware para rotas do NextAuth e debug público
  if (request.nextUrl.pathname.startsWith('/api/auth/') || 
      request.nextUrl.pathname.startsWith('/api/public-debug')) {
    return NextResponse.next();
  }

  // Log de requisições para debug (apenas para outras rotas)
  if (process.env.NODE_ENV === 'development') {
    console.log('[Middleware]', request.method, request.nextUrl.pathname);
  }

  // Adicionar headers CORS para APIs (exceto NextAuth)
  if (request.nextUrl.pathname.startsWith('/api/') && 
      !request.nextUrl.pathname.startsWith('/api/auth/')) {
    const response = NextResponse.next();
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (NextAuth routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api/auth|_next/static|_next/image|favicon.ico).*)',
  ],
};
