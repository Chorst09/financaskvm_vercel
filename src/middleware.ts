import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

/**
 * Middleware de autenticação e proteção de rotas — executa no Edge Runtime.
 *
 * Estratégia:
 *  1. Rotas públicas → passa direto.
 *  2. Rotas protegidas sem token JWT → redirect para /auth/signin.
 *  3. Rotas protegidas com token JWT → passa (verificação de licença fica
 *     no /api/user/check-access, chamado pelo layout das rotas protegidas).
 *     Isso evita DB calls no middleware (Edge não acessa Prisma/PostgreSQL).
 *
 * A verificação de licença (trial expirado, inactive, expired) é feita em
 * /api/user/check-access e no layout de (protected), não aqui, porque o
 * middleware Edge não tem acesso direto ao banco.
 */

// Rotas completamente públicas — nunca requerem autenticação
const PUBLIC_PATHS = [
  '/',
  '/preview',
  '/plans',
  '/auth/signin',
  '/auth/signup',
  '/auth/error',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/checkout',
  '/checkout-result',
  '/payment-pending',
  '/payment/success',
  '/payment/failure',
  '/payment/pending',
  '/pending-approval',
  '/account-suspended',
  '/license-expired',
  '/dimensionamento',
  '/api/pluggy/webhook',
  '/api/health',
  '/welcome',
];

// Prefixos públicos (qualquer sub-rota)
const PUBLIC_PREFIXES = [
  '/api/auth/',
  '/api/public/',
  '/api/webhooks/',
  '/api/payments/',
  '/api/license-plans',
  '/_next/',
  '/favicon',
  '/images/',
  '/icons/',
];

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.includes(pathname)) return true;
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p + '/'))) return true;
  if (PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return true;
  // Arquivos estáticos
  if (/\.(ico|png|jpg|jpeg|svg|webp|css|js|woff2?|ttf|map)$/.test(pathname)) return true;
  return false;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Sempre permitir rotas públicas
  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  // Verificar token JWT do NextAuth (leve, sem DB)
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token) {
    const signInUrl = new URL('/auth/signin', request.url);
    signInUrl.searchParams.set('callbackUrl', request.url);
    return NextResponse.redirect(signInUrl);
  }

  // Bloquear conta suspensa/reprovada diretamente no middleware
  const status = token.status as string | undefined;
  if (status === 'suspended') {
    return NextResponse.redirect(new URL('/account-suspended', request.url));
  }

  // Rotas de admin: exigir role=admin
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin/')) {
    const role = token.role as string | undefined;
    if (role !== 'admin') {
      if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'Acesso exclusivo do MASTER do sistema' }, { status: 403 });
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // Aplicar middleware a todas as rotas exceto _next internals e estáticos
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
