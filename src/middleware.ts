import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  async function middleware(req) {
    const token = req.nextauth.token;
    
    // Se não tem token, deixa o withAuth redirecionar
    if (!token) {
      return NextResponse.next();
    }

    // Verificar se precisa checar licença (rotas protegidas)
    const protectedRoutes = [
      '/home',
      '/dashboard',
      '/bank-accounts',
      '/credit-cards',
      '/transactions',
      '/investments',
      '/forecasts',
      '/settings',
      '/profile',
      '/monthly-analysis',
      '/previsto-vs-realizado',
      '/financial-goals',
      '/renovations',
      '/travel',
      '/vehicles',
    ];

    const isProtectedRoute = protectedRoutes.some(route => 
      req.nextUrl.pathname.startsWith(route)
    );

    if (isProtectedRoute) {
      // Admin sempre tem acesso
      if ((token as any).role === 'admin') {
        return NextResponse.next();
      }

      // Verificar status via API (não usa Prisma no middleware)
      const baseUrl = req.nextUrl.origin;
      try {
        const response = await fetch(`${baseUrl}/api/user/check-access`, {
          headers: {
            'Authorization': `Bearer ${token.sub}`,
          },
        });

        if (!response.ok) {
          const data = await response.json();
          
          // Redirecionar baseado no status
          if (data.redirect) {
            return NextResponse.redirect(new URL(data.redirect, req.url));
          }
        }
      } catch (error) {
        console.error('Erro ao verificar acesso:', error);
        // Em caso de erro, permite acesso (fail-safe)
      }
    }
    
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => {
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|auth|pending-approval|license-expired|account-suspended).*)',
  ],
};
