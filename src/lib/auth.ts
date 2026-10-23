import NextAuth from 'next-auth';
import { authOptions } from './auth-unified';

const handler = NextAuth(authOptions);

export { authOptions };
export default handler;
