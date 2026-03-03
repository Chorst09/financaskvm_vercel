import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth-d1';

// Configuração para evitar erros de fetch durante desenvolvimento
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };