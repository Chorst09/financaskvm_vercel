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
const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

if (googleClientId && googleClientSecret && 
    googleClientSecret !== 'your-google-client-secret') {
  providers.push(
    GoogleProvider({
      clientId: googleClientId,
      clientSecret: googleClientSecret,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          scope: "openid email profile https://www.googleapis.com/auth/drive.appdata"
        }
      }
    })
  );
}

export const authOptions: NextAuthOptions = {
  adapter: process.env.SKIP_ENV_VALIDATION ? undefined : PrismaAdapter(prisma),
  providers,
  debug: process.env.NODE_ENV === 'development',
  pages: {
    signIn: '/auth/signin',
  },
  callbacks: {
    async signIn({ user, account }) {
      console.log('[AUTH] SignIn callback:', { 
        provider: account?.provider, 
        userEmail: user.email,
        userId: user.id 
      });

      // Para login com Google OAuth
      if (account?.provider === 'google' && user.email) {
        try {
          console.log('[AUTH] Verificando usuário Google no banco:', user.email);
          
          const dbUser = await prisma.user.findUnique({
            where: { email: user.email },
            select: { 
              id: true,
              status: true, 
              licenseStatus: true,
              role: true 
            },
          });

          console.log('[AUTH] Usuário encontrado no banco:', dbUser);

          if (dbUser) {
            // Bloquear usuários pendentes ou suspensos
            if (dbUser.status === 'pending') {
              console.log('[AUTH] Login bloqueado - usuário pendente');
              return false;
            }
            if (dbUser.status === 'suspended') {
              console.log('[AUTH] Login bloqueado - usuário suspenso');
              return false;
            }
            
            // Atualizar conexão do Google Drive se necessário
            if (!dbUser.googleDriveConnected) {
              try {
                await prisma.user.update({
                  where: { email: user.email },
                  data: { googleDriveConnected: true }
                });
                console.log('[AUTH] Google Drive conectado para usuário existente');
              } catch (updateError) {
                console.error('[AUTH] Erro ao atualizar conexão Google Drive:', updateError);
              }
            }
            
            console.log('[AUTH] Login autorizado para usuário existente');
            return true;
          } else {
            console.log('[AUTH] Usuário não encontrado no banco - permitindo login (será criado pelo adapter)');
            return true;
          }
        } catch (error) {
          console.error('[AUTH] Error checking user status during sign in:', error);
          // Não bloquear em caso de erro de banco - permitir login
          console.log('[AUTH] Permitindo login apesar do erro de verificação');
          return true;
        }
      }
      
      console.log('[AUTH] Login autorizado (não é Google OAuth)');
      return true;
    },
    async jwt({ token, user, account, trigger }) {
      console.log('[AUTH] JWT callback:', { 
        hasUser: !!user, 
        hasAccount: !!account, 
        provider: account?.provider,
        trigger,
        tokenId: token.id 
      });

      if (user) {
        console.log('[AUTH] Adicionando user ao token:', user.id);
        token.id = user.id;
        
        // Marcar se veio do Google para verificar primeiro login depois
        if (account?.provider === 'google') {
          token.isGoogleLogin = true;
          console.log('[AUTH] Marcado como login do Google');
        }
      }
      
      // Buscar role do usuário no banco (skip durante build)
      if (token.id && !process.env.SKIP_ENV_VALIDATION) {
        try {
          console.log('[AUTH] Buscando dados do usuário no banco:', token.id);
          
          const dbUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: { role: true, status: true, licenseStatus: true, googleDriveConnected: true },
          });
          
          if (dbUser) {
            console.log('[AUTH] Dados do usuário encontrados:', dbUser);
            token.role = dbUser.role;
            token.status = dbUser.status;
            token.licenseStatus = dbUser.licenseStatus;
            token.googleDriveConnected = dbUser.googleDriveConnected;
          } else {
            console.log('[AUTH] Usuário não encontrado no banco para ID:', token.id);
          }
        } catch (error) {
          console.error('[AUTH] Error fetching user during JWT callback:', error);
        }
      }
      
      console.log('[AUTH] Token final:', { 
        id: token.id, 
        role: token.role, 
        status: token.status,
        isGoogleLogin: token.isGoogleLogin 
      });
      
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
    async redirect({ url, baseUrl }) {
      console.log('[AUTH] Redirect callback:', { url, baseUrl });
      
      // Se a URL contém callback do Google, redirecionar para dashboard
      if (url.includes('/api/auth/callback/google')) {
        const dashboardUrl = `${baseUrl}/dashboard`;
        console.log('[AUTH] Login Google detectado, redirecionando para dashboard:', dashboardUrl);
        return dashboardUrl;
      }
      
      // Se a URL é de signin e não é callback, redirecionar para dashboard
      if (url.includes('/auth/signin') && !url.includes('callback')) {
        const dashboardUrl = `${baseUrl}/dashboard`;
        console.log('[AUTH] Signin detectado, redirecionando para dashboard:', dashboardUrl);
        return dashboardUrl;
      }
      
      // Se a URL é relativa e aponta para dashboard, permitir
      if (url.startsWith('/dashboard')) {
        const dashboardUrl = `${baseUrl}/dashboard`;
        console.log('[AUTH] Redirecionando para dashboard:', dashboardUrl);
        return dashboardUrl;
      }
      
      // Se a URL é relativa, usar baseUrl
      if (url.startsWith('/')) {
        const redirectUrl = `${baseUrl}${url}`;
        console.log('[AUTH] Redirecionando para URL relativa:', redirectUrl);
        return redirectUrl;
      }
      
      // Se a URL é do mesmo domínio, permitir
      if (url.startsWith(baseUrl)) {
        console.log('[AUTH] Redirecionando para URL do mesmo domínio:', url);
        return url;
      }
      
      // Caso contrário, redirecionar para o dashboard
      const defaultUrl = `${baseUrl}/dashboard`;
      console.log('[AUTH] Redirecionando para dashboard (default):', defaultUrl);
      return defaultUrl;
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
