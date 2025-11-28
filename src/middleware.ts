import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';
import { checkLicense } from './middleware/license-check';

export default withAuth(
  async function middleware(req) {
    // Verificar licença para rotas protegidas
    if (req.nextUrl.pathname.startsWith('/home') || 
        req.nextUrl.pathname.startsWith('/dashboard') ||
        req.nextUrl.pathname.startsWith('/bank-accounts') ||
        req.nextUrl.pathname.startsWith('/credit-cards') ||
        req.nextUrl.pathname.startsWith('/transactions') ||
        req.nextUrl.pathname.startsWith('/investments') ||
        req.nextUrl.pathname.startsWith('/forecasts') ||
        req.nextUrl.pathname.startsWith('/settings')) {
      return await checkLicense(req);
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
