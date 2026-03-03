import NextAuth from 'next-auth';
import { authOptions } from './auth-d1';

// Compatibilidade: manter importações legadas de "@/lib/auth" apontando para D1.
const handler = NextAuth(authOptions);

export { authOptions };
export default handler;
