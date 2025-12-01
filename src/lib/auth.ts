import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { prisma } from './prisma';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

// Configurar providers dinamicamente
const providers = [
  CredentialsProvider({
    name: 'Credentials',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Senha', type: 'password' },
    },
    async authorize(credentials) {
      // Durante o build, retornar null
      if (process.env.SKIP_ENV_VALIDATION) {
        return null;
      }

      const validatedCredentials = credentialsSchema.safeParse(credentials);

      if (!validatedCredentials.success) {
        return null;
      }

      const user = await prisma.user.findUnique({
        where: { email: validatedCredentials.data.email },
      });

      if (!user || !user.password) {
        return null;
      }

      // Bloquear usuários pendentes ou suspensos
      if (user.status === 'pending') {
        throw new Error('Sua conta está aguardando aprovação do administrador');
      }

      if (user.status === 'suspended') {
        throw new Error('Sua conta foi suspensa. Entre em contato com o administrador');
      }

      const passwordMatch = await bcrypt.compare(
        validatedCredentials.data.password,
        user.password
      );

      if (!passwordMatch) {
        return null;
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.imageUrl,
      };
    },
  }),
];

// Adicionar Google Provider apenas se as credenciais estiverem configuradas
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && 
    process.env.GOOGLE_CLIENT_SECRET !== 'your-google-client-secret') {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          scope: "openid email profile"
        }
      }
    })
  );
}

export const authOptions: NextAuthOptions = {
  adapter: process.env.SKIP_ENV_VALIDATION ? undefined : PrismaAdapter(prisma),
  providers,
  pages: {
    signIn: '/auth/signin',
  },
  callbacks: {
    async signIn({ user, account }) {
      // Para login com Google OAuth
      if (account?.provider === 'google' && user.email) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { email: user.email },
            select: { status: true },
          });

          if (dbUser) {
            // Bloquear usuários pendentes ou suspensos
            if (dbUser.status === 'pending') {
              return false;
            }
            if (dbUser.status === 'suspended') {
              return false;
            }
          }
        } catch (error) {
          console.error('Error checking user status during sign in:', error);
        }
      }
      
      return true;
    },
    async jwt({ token, user, account, trigger }) {
      if (user) {
        token.id = user.id;
        
        // Marcar se veio do Google para verificar primeiro login depois
        if (account?.provider === 'google') {
          token.isGoogleLogin = true;
        }
      }
      
      // Buscar role do usuário no banco (skip durante build)
      if (token.id && !process.env.SKIP_ENV_VALIDATION) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: { role: true, status: true, licenseStatus: true, googleDriveConnected: true },
          });
          if (dbUser) {
            token.role = dbUser.role;
            token.status = dbUser.status;
            token.licenseStatus = dbUser.licenseStatus;
            token.googleDriveConnected = dbUser.googleDriveConnected;
          }
        } catch (error) {
          console.error('Error fetching user during JWT callback:', error);
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string;
        (session.user as any).role = token.role;
        (session.user as any).status = token.status;
        (session.user as any).licenseStatus = token.licenseStatus;
        (session.user as any).googleDriveConnected = token.googleDriveConnected;
        (session.user as any).isGoogleLogin = token.isGoogleLogin;
      }
      return session;
    },
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 dias
  },
  events: {
    async signIn({ user, account, isNewUser }) {
      // Log para debug
      console.log('🔐 Sign in event:', {
        userId: user.id,
        provider: account?.provider,
        isNewUser,
      });
    },
  },
};

export default NextAuth(authOptions);
