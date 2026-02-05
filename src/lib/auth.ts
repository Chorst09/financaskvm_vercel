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

        // Bloquear usuários pendentes ou suspensos
        if (user.status === 'pending') {
          throw new Error('Sua conta está aguardando aprovação do administrador');
        }

        if (user.status === 'suspended') {
          throw new Error('Sua conta foi suspensa. Entre em contato com o administrador');
        }

        const passwordMatch = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!passwordMatch) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          // image removida para evitar erro 431 - imagem é buscada separadamente via API
        };
      } catch (error) {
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
  adapter: isBuildTime() ? undefined : PrismaAdapter(prisma),
  providers,
  debug: false, // Desabilitar debug para evitar logs excessivos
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
        secure: false, // HTTP para o KVM
        domain: '.72.60.195.200.sslip.io'
      }
    }
  },
  callbacks: {
    async signIn({ user, account }) {
      // Durante o build, permitir sempre
      if (isBuildTime()) {
        return true;
      }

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
      
      return true;
    },
    async jwt({ token, user, account, trigger, session }) {
      if (isBuildTime()) {
        return token;
      }

      if (user) {
        token.id = user.id;
        
        // Marcar se veio do Google para verificar primeiro login depois
        if (account?.provider === 'google') {
          token.isGoogleLogin = true;
        }
      }
      
      // Quando há update (ex: /api/make-admin), buscar dados frescos do banco
      if (trigger === 'update' && token.id && !isBuildTime()) {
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
          console.error('[AUTH] Error fetching user during update trigger:', error);
        }
      } else if (!token.role || trigger === 'signIn') {
        // Buscar role do usuário no banco (skip durante build)
        if (token.id && !isBuildTime()) {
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
            } else {
              // Se usuário não existe no banco, manter valores padrão mas não invalidar sessão
              token.role = token.role || 'user';
              token.status = token.status || 'active';
              token.licenseStatus = token.licenseStatus || 'trial';
              token.googleDriveConnected = token.googleDriveConnected || false;
            }
          } catch (error) {
            console.error('[AUTH] Error fetching user during JWT callback:', error);
            // Em caso de erro, manter valores existentes ou padrão
            token.role = token.role || 'user';
            token.status = token.status || 'active';
            token.licenseStatus = token.licenseStatus || 'trial';
            token.googleDriveConnected = token.googleDriveConnected || false;
          }
        }
      }
      
      // Limpar dados desnecessários do token para reduzir tamanho
      // Remove access_token, refresh_token, image e outros dados do OAuth que não são necessários
      const cleanToken: any = {
        id: token.id,
        email: token.email,
        name: token.name,
        // picture removido - imagem buscada via API quando necessário
        role: token.role,
        status: token.status,
        licenseStatus: token.licenseStatus,
        googleDriveConnected: token.googleDriveConnected,
        isGoogleLogin: token.isGoogleLogin,
        sub: token.sub,
        iat: token.iat,
        exp: token.exp,
        jti: token.jti,
      };
      
      return cleanToken;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string;
        (session.user as any).role = token.role;
        (session.user as any).status = token.status;
        (session.user as any).licenseStatus = token.licenseStatus;
        (session.user as any).googleDriveConnected = token.googleDriveConnected;
        (session.user as any).isGoogleLogin = token.isGoogleLogin;
        // Gerar backend token dinamicamente, não armazenar no JWT
        (session.user as any).token = generateBackendToken(token.id as string, token.email as string);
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

export default NextAuth(authOptions);
