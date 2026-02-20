import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { prisma } from './prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

// Função para verificar se estamos em ambiente de build
const isBuildTime = () => {
  return process.env.SKIP_ENV_VALIDATION === 'true' || 
         process.env.CI === 'true';
};

// Função para gerar JWT token para o backend (versão simplificada)
const generateBackendToken = (userId: string, email: string) => {
  const secret = process.env.NEXTAUTH_SECRET || 'fallback-secret';
  // Token minimalista com apenas o essencial
  return jwt.sign(
    { sub: userId, email },
    secret,
    { expiresIn: '7d' } // Reduzido de 30d para 7d
  );
};

// Configurar providers dinamicamente
const providers = [
  CredentialsProvider({
    name: 'Credentials',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Senha', type: 'password' },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) {
        return null;
      }

      try {
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.password) {
          return null;
        }

        // Bloquear usuários pendentes ou suspensos com códigos específicos
        if (user.status === 'pending') {
          throw new Error('ACCOUNT_PENDING');
        }

        if (user.status === 'suspended') {
          throw new Error('ACCOUNT_SUSPENDED');
        }

        const passwordMatch = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!passwordMatch) {
          return null;
        }

        const userObject = {
          id: user.id,
          email: user.email,
          name: user.name,
        };
        
        console.log('[CREDENTIALS] Login successful, returning user:', userObject);
        return userObject;
      } catch (error) {
        if (error instanceof Error && (error.message === 'ACCOUNT_PENDING' || error.message === 'ACCOUNT_SUSPENDED')) {
          throw error;
        }
        console.error('[AUTH] Error in credentials provider:', error);
        return null;
      }
    },
  }),
];

// Adicionar Google Provider apenas se as credenciais estiverem configuradas
const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

if (googleClientId && googleClientSecret && 
    googleClientSecret !== 'your-google-client-secret' &&
    !isBuildTime()) {
  providers.push(
    GoogleProvider({
      clientId: googleClientId,
      clientSecret: googleClientSecret,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          scope: "openid email profile https://www.googleapis.com/auth/drive.appdata https://www.googleapis.com/auth/calendar.events"
        }
      }
    })
  );
}

export const authOptions: NextAuthOptions = {
  // Não usar PrismaAdapter com JWT strategy
  providers,
  debug: process.env.NODE_ENV === 'development' || process.env.DEBUG_AUTH === 'true', // Habilitar debug em dev ou quando DEBUG_AUTH=true
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // Reduzido para 7 dias
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        // Configuração segura: secure=true apenas se HTTPS, false para HTTP
        // Para o KVM (HTTP), sempre usar secure=false
        secure: false,
        // Não fixar domain para permitir acesso por IP
      }
    }
  },
  callbacks: {
    async authorized({ auth }) {
      // Este callback é chamado em cada requisição
      // Aqui podemos verificar e atualizar o token se necessário
      return !!auth;
    },
    async signIn({ user, account }) {
      // Durante o build, permitir sempre
      if (isBuildTime()) {
        return true;
      }

      console.log('[SIGNIN] User object:', user);

      // Para login com Google OAuth
      if (account?.provider === 'google' && user.email) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { email: user.email },
            select: { 
              id: true,
              status: true, 
              licenseStatus: true,
              role: true,
              googleDriveConnected: true
            },
          });

          if (dbUser) {
            // Bloquear usuários pendentes ou suspensos
            if (dbUser.status === 'pending') {
              return false;
            }
            if (dbUser.status === 'suspended') {
              return false;
            }
            
            // Atualizar conexão do Google Drive se necessário
            if (!dbUser.googleDriveConnected) {
              try {
                await prisma.user.update({
                  where: { email: user.email },
                  data: { googleDriveConnected: true }
                });
              } catch (updateError) {
                console.error('[AUTH] Erro ao atualizar conexão Google Drive:', updateError);
              }
            }
            
            return true;
          } else {
            return true;
          }
        } catch (error) {
          console.error('[AUTH] Error checking user status during sign in:', error);
          // Não bloquear em caso de erro de banco - permitir login
          return true;
        }
      }
      
      // Para Credentials, o user já vem do authorize
      if (user && user.email) {
        console.log('[SIGNIN] Credentials login for:', user.email);
        return true;
      }
      
      return true;
    },
    async jwt({ token, user, account, trigger, session }) {
      if (isBuildTime()) {
        return token;
      }

      // Se há um user object (novo login), usar o ID dele
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        console.log('[JWT] New login detected, setting token.id:', token.id);
      }

      // Se não temos ID mas temos email, buscar do banco
      if (!token.id && token.email) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { email: token.email as string },
            select: { id: true, role: true, status: true, licenseStatus: true, googleDriveConnected: true },
          });
          
          if (dbUser) {
            token.id = dbUser.id;
            token.role = dbUser.role;
            token.status = dbUser.status;
            token.licenseStatus = dbUser.licenseStatus;
            token.googleDriveConnected = dbUser.googleDriveConnected;
            console.log('[JWT] Fetched user by email, role:', token.role);
          }
        } catch (error) {
          console.error('[JWT] Error fetching user by email:', error);
        }
      }

      // SEMPRE buscar role do banco se temos um ID
      if (token.id) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: { role: true, status: true, licenseStatus: true, googleDriveConnected: true },
          });
          
          if (dbUser) {
            token.role = dbUser.role || 'user';
            token.status = dbUser.status || 'pending';
            token.licenseStatus = dbUser.licenseStatus || 'trial';
            token.googleDriveConnected = dbUser.googleDriveConnected || false;
            console.log('[JWT] Refreshed token for user', token.id, 'role:', token.role, 'status:', token.status);
          } else {
            // token.id pode estar desatualizado (ex.: troca de banco) ou ser o ID do provider (Google OAuth).
            // Tentar relinkar pelo email antes de cair em defaults.
            if (token.email) {
              const userByEmail = await prisma.user.findUnique({
                where: { email: token.email as string },
                select: { id: true, role: true, status: true, licenseStatus: true, googleDriveConnected: true },
              });

              if (userByEmail) {
                token.id = userByEmail.id;
                token.role = userByEmail.role || 'user';
                token.status = userByEmail.status || 'pending';
                token.licenseStatus = userByEmail.licenseStatus || 'trial';
                token.googleDriveConnected = userByEmail.googleDriveConnected || false;
                console.warn('[JWT] User not found by id; linked by email:', token.email, '->', token.id);
              } else {
                // Ultimo recurso: criar usuario para evitar falhas por FK (ex.: Google login sem cadastro previo
                // ou banco resetado mantendo cookie JWT).
                try {
                  const created = await prisma.user.create({
                    data: {
                      id: token.id as string,
                      email: token.email as string,
                      name: (token.name as string) || 'Usuário',
                      status: 'active',
                      licenseStatus: 'trial',
                      googleDriveConnected: account?.provider === 'google',
                    },
                    select: { id: true, role: true, status: true, licenseStatus: true, googleDriveConnected: true },
                  });

                  token.id = created.id;
                  token.role = created.role || 'user';
                  token.status = created.status || 'pending';
                  token.licenseStatus = created.licenseStatus || 'trial';
                  token.googleDriveConnected = created.googleDriveConnected || false;
                  console.warn('[JWT] User not found; created new user record for:', token.email);
                } catch (createError) {
                  console.error('[JWT] Error creating user fallback:', createError);
                  // Pode ter havido corrida de requests e o usuario foi criado em paralelo.
                  try {
                    const userAfterFailure = await prisma.user.findUnique({
                      where: { email: token.email as string },
                      select: { id: true, role: true, status: true, licenseStatus: true, googleDriveConnected: true },
                    });

                    if (userAfterFailure) {
                      token.id = userAfterFailure.id;
                      token.role = userAfterFailure.role || 'user';
                      token.status = userAfterFailure.status || 'pending';
                      token.licenseStatus = userAfterFailure.licenseStatus || 'trial';
                      token.googleDriveConnected = userAfterFailure.googleDriveConnected || false;
                      console.warn('[JWT] Linked user after create failure:', token.email, '->', token.id);
                    } else {
                      token.role = token.role || 'user';
                      token.status = token.status || 'pending';
                      token.licenseStatus = token.licenseStatus || 'trial';
                      token.googleDriveConnected = token.googleDriveConnected || false;
                    }
                  } catch (requeryError) {
                    console.error('[JWT] Error requerying user after create failure:', requeryError);
                    token.role = token.role || 'user';
                    token.status = token.status || 'pending';
                    token.licenseStatus = token.licenseStatus || 'trial';
                    token.googleDriveConnected = token.googleDriveConnected || false;
                  }
                }
              }
            } else {
              console.warn('[JWT] User not found in database:', token.id);
              // Definir valores padrão se usuário não encontrado
              token.role = token.role || 'user';
              token.status = token.status || 'pending';
              token.licenseStatus = token.licenseStatus || 'trial';
              token.googleDriveConnected = token.googleDriveConnected || false;
            }
          }
        } catch (error) {
          console.error('[JWT] Error fetching user:', error);
          // Manter valores existentes em caso de erro
          token.role = token.role || 'user';
          token.status = token.status || 'pending';
          token.licenseStatus = token.licenseStatus || 'trial';
          token.googleDriveConnected = token.googleDriveConnected || false;
        }
      }
      
      // Garantir que role sempre tem um valor
      if (!token.role) {
        token.role = 'user';
      }
      
      console.log('[JWT] Final token:', { id: token.id, email: token.email, role: token.role });
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string || '';
        (session.user as any).role = token.role as string || 'user';
        (session.user as any).status = token.status as string || 'pending';
        (session.user as any).licenseStatus = token.licenseStatus as string || 'trial';
        (session.user as any).googleDriveConnected = token.googleDriveConnected as boolean || false;
        (session.user as any).isGoogleLogin = token.isGoogleLogin;
        // Gerar backend token dinamicamente, não armazenar no JWT
        (session.user as any).token = generateBackendToken(token.id as string, token.email as string);
        
        console.log('[SESSION] Session updated for user', (session.user as any).id, 'role:', (session.user as any).role, 'email:', session.user.email);
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Se a URL contém callback do Google, redirecionar para dashboard
      if (url.includes('/api/auth/callback/google')) {
        return `${baseUrl}/dashboard`;
      }
      
      // Se a URL é de signin e não é callback, redirecionar para dashboard
      if (url.includes('/auth/signin') && !url.includes('callback')) {
        return `${baseUrl}/dashboard`;
      }
      
      // Se a URL é relativa e aponta para dashboard, permitir
      if (url.startsWith('/dashboard')) {
        return `${baseUrl}/dashboard`;
      }
      
      // Se a URL é relativa, usar baseUrl
      if (url.startsWith('/')) {
        return `${baseUrl}${url}`;
      }
      
      // Se a URL é do mesmo domínio, permitir
      if (url.startsWith(baseUrl)) {
        return url;
      }
      
      // Caso contrário, redirecionar para o dashboard
      return `${baseUrl}/dashboard`;
    },
  },
  events: {
    async signIn({ user, account, isNewUser }) {
      // Eventos de sign in podem ser processados aqui se necessário
    },
  },
};

export { authOptions };
