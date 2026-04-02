/**
 * Configuração de autenticação com Cloudflare D1
 * Versão alternativa que não usa Prisma
 */

import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import {
  findUserByEmail,
  verifyPassword,
  createUser,
  findUserById,
} from './d1-auth-adapter';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

// Função para gerar JWT token
const generateBackendToken = (userId: string, email: string) => {
  const secret = process.env.NEXTAUTH_SECRET || 'fallback-secret';
  return jwt.sign(
    { sub: userId, email },
    secret,
    { expiresIn: '7d' }
  );
};

// Função para verificar se estamos em ambiente de build
const isBuildTime = () => {
  return (
    process.env.SKIP_ENV_VALIDATION === 'true' || process.env.CI === 'true'
  );
};

// Configurar providers
const providers: any[] = [
  CredentialsProvider({
    name: 'Credentials',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Senha', type: 'password' },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) {
        console.log('[AUTH] Missing credentials');
        return null;
      }

      try {
        // Buscar usuário no D1
        const user = await findUserByEmail(credentials.email);

        if (!user || !user.password) {
          console.log('[AUTH] User not found or no password:', credentials.email);
          return null;
        }

        // Verificar status da conta
        if (user.status === 'pending') {
          throw new Error('ACCOUNT_PENDING');
        }

        if (user.status === 'suspended') {
          throw new Error('ACCOUNT_SUSPENDED');
        }

        // Verificar senha
        const passwordMatch = await verifyPassword(
          credentials.password,
          user.password
        );

        if (!passwordMatch) {
          console.log('[AUTH] Password mismatch for:', credentials.email);
          return null;
        }

        console.log('[AUTH] Login successful for:', credentials.email);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
        };
      } catch (error) {
        if (
          error instanceof Error &&
          (error.message === 'ACCOUNT_PENDING' ||
            error.message === 'ACCOUNT_SUSPENDED')
        ) {
          throw error;
        }
        console.error('[AUTH] Error in credentials provider:', error);
        return null;
      }
    },
  }),
];

// Adicionar Google Provider se configurado
const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

if (
  googleClientId &&
  googleClientSecret &&
  googleClientSecret !== 'your-google-client-secret' &&
  !isBuildTime()
) {
  providers.push(
    GoogleProvider({
      clientId: googleClientId,
      clientSecret: googleClientSecret,
    })
  );
}

export const authOptions: NextAuthOptions = {
  providers,
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  debug: process.env.NODE_ENV === 'development',
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.role = (user as any).role;
        token.status = (user as any).status;
      }

      // Garantir role/status mesmo em requests subsequentes
      if ((!token.role || !token.status) && token.email) {
        const dbUser = await findUserByEmail(token.email as string);
        if (dbUser) {
          token.role = dbUser.role;
          token.status = dbUser.status;
          token.id = token.id || dbUser.id;
          token.name = token.name || dbUser.name;
        }
      }

      if (account?.provider === 'google') {
        token.provider = 'google';
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        (session.user as any).role = (token.role as string) || 'user';
        (session.user as any).status = (token.status as string) || 'active';
        // Compatibilidade com rotas antigas que ainda leem esses campos
        (session.user as any).licenseStatus = 'active';
        (session.user as any).googleDriveConnected = false;
        (session.user as any).token = generateBackendToken(
          token.id as string,
          token.email as string
        );
      }

      return session;
    },

    async signIn({ user, account, profile }) {
      // Se for Google OAuth
      if (account?.provider === 'google' && profile) {
        try {
          // Buscar ou criar usuário
          let dbUser = await findUserByEmail(profile.email || '');

          if (!dbUser) {
            // Criar novo usuário
            dbUser = await createUser(
              profile.email || '',
              profile.name || 'User',
              '' // Sem senha para OAuth
            );
          }

          if (!dbUser) {
            return false;
          }

          // Atualizar user object
          user.id = dbUser.id;
          user.email = dbUser.email;
          user.name = dbUser.name;

          return true;
        } catch (error) {
          console.error('[AUTH] Error in Google signIn:', error);
          return false;
        }
      }

      return true;
    },
  },
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 dias
  },
  jwt: {
    secret: process.env.NEXTAUTH_SECRET || 'temporary-secret-please-change',
    maxAge: 7 * 24 * 60 * 60, // 7 dias
  },
  secret: process.env.NEXTAUTH_SECRET || 'temporary-secret-please-change',
};

export default NextAuth(authOptions);
