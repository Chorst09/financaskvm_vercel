/**
 * Configuração unificada de autenticação
 * Funciona tanto com PostgreSQL quanto com fallback local
 */

import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { centralPrisma as prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { provisionFamily } from './tenancy/provision';
import { randomUUID } from 'node:crypto';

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
    process.env.SKIP_ENV_VALIDATION === 'true' || 
    process.env.CI === 'true'
  );
};

// Função para testar conectividade do banco
async function testDatabaseConnection(): Promise<boolean> {
  if (isBuildTime()) {
    return true; // Skip durante build
  }
  
  try {
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.error('[AUTH] Database connection failed:', error);
    return false;
  }
}

// Cache para evitar múltiplas tentativas de conexão
let dbConnectionStatus: boolean | null = null;
let lastConnectionCheck = 0;
const CONNECTION_CHECK_INTERVAL = 30000; // 30 segundos

async function isDatabaseAvailable(): Promise<boolean> {
  const now = Date.now();
  
  if (dbConnectionStatus !== null && (now - lastConnectionCheck) < CONNECTION_CHECK_INTERVAL) {
    return dbConnectionStatus;
  }
  
  dbConnectionStatus = await testDatabaseConnection();
  lastConnectionCheck = now;
  
  return dbConnectionStatus;
}

// Usuários de fallback para quando o banco não estiver disponível
const FALLBACK_USERS = [
  {
    id: '923832c5-9db1-40ca-9137-8ec7ba3c2303',
    email: 'chorstconsult@gmail.com',
    name: 'Carlos Horst',
    password: '$2a$10$1J131CnbqiLMhjSEDVKeeuP7HI357TjpNkDgw6B6/F36VWrqAeWxe',
    role: 'admin',
    status: 'active'
  },
  {
    id: '2cb87cf5-9465-405c-8fbe-1252c01c9fe0',
    email: 'chorst0918@gmail.com',
    name: 'Carlos',
    password: '$2a$10$1J131CnbqiLMhjSEDVKeeuP7HI357TjpNkDgw6B6/F36VWrqAeWxe',
    role: 'user',
    status: 'active'
  }
];

// Função para buscar usuário (com fallback)
async function findUser(email: string) {
  const dbAvailable = await isDatabaseAvailable();
  
  if (dbAvailable) {
    try {
      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() }
      });
      
      if (user) {
        console.log('[AUTH] User found in database:', email, '- role:', user.role, '- status:', user.status);
        return user;
      }
      console.log('[AUTH] User not in database, trying fallback:', email);
    } catch (error) {
      console.error('[AUTH] Database query failed:', error);
    }
  } else {
    console.log('[AUTH] Database unavailable, using fallback users');
  }
  
  // Fallback para usuários hardcoded
  const fallbackUser = process.env.NODE_ENV === 'development'
    ? FALLBACK_USERS.find(u => u.email.toLowerCase() === email.toLowerCase())
    : undefined;
  if (fallbackUser) {
    console.log('[AUTH] Using fallback user:', email);
    return fallbackUser;
  }
  
  console.log('[AUTH] User not found anywhere:', email);
  return null;
}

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
        console.log('[AUTH] Attempting login for:', credentials.email);
        
        // Buscar usuário
        const user = await findUser(credentials.email);

        if (!user || !user.password) {
          console.log('[AUTH] User not found or no password:', credentials.email);
          return null;
        }

        // Verificar status da conta
        if (user.status === 'pending') {
          console.log('[AUTH] Account pending:', credentials.email);
          throw new Error('ACCOUNT_PENDING');
        }

        if (user.status === 'suspended') {
          console.log('[AUTH] Account suspended:', credentials.email);
          throw new Error('ACCOUNT_SUSPENDED');
        }

        // Verificar senha
        const passwordMatch = await bcrypt.compare(credentials.password, user.password);

        if (!passwordMatch) {
          console.log('[AUTH] Password mismatch for:', credentials.email, '- source:', user.password?.startsWith('$2a$') ? 'db' : 'fallback');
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
        const dbUser = await findUser(token.email as string);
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

      // Only server-side database values may populate tenant claims.
      if (token.id) {
        const tenantUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { familyId: true, familyRole: true, family: { select: { schemaName: true } } },
        });
        token.familyId = tenantUser?.familyId ?? null;
        token.familyRole = tenantUser?.familyRole ?? null;
        token.schemaName = tenantUser?.family?.schemaName ?? null;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.familyId = token.familyId as string | null;
        session.user.familyRole = token.familyRole as 'ADMIN' | 'MEMBER' | null;
        session.user.schemaName = token.schemaName as string | null;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        (session.user as any).role = (token.role as string) || 'user';
        (session.user as any).status = (token.status as string) || 'active';
        // Compatibilidade com rotas antigas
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
          let dbUser = await findUser(profile.email || '');

          if (!dbUser) {
            // Tentar criar no banco se disponível
            const dbAvailable = await isDatabaseAvailable();
            if (dbAvailable) {
              try {
                const result = await provisionFamily({
                  email: profile.email || '', name: profile.name || 'User',
                  familyName: `Família de ${profile.name || 'User'}`,
                  password: randomUUID() + randomUUID(),
                });
                dbUser = await prisma.user.findUnique({ where: { id: result.user.id } });
              } catch (error) {
                console.error('[AUTH] Failed to create user:', error);
              }
            }
          }

          if (!dbUser) {
            console.log('[AUTH] Cannot create user, database unavailable');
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
    secret: process.env.NEXTAUTH_SECRET,
    maxAge: 7 * 24 * 60 * 60, // 7 dias
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
