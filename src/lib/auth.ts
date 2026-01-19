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

// Função para verificar se estamos em ambiente de build
const isBuildTime = () => {
  return process.env.SKIP_ENV_VALIDATION === 'true' || 
         process.env.CI === 'true';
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
      console.log('🔐 NextAuth authorize called with:', credentials?.email);

      if (!credentials?.email || !credentials?.password) {
        console.log('❌ Missing credentials');
        return null;
      }

      try {
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        console.log('👤 User found:', user ? 'Yes' : 'No');
        console.log('🔑 User has password:', user?.password ? 'Yes' : 'No');
        console.log('📊 User status:', user?.status);

        if (!user || !user.password) {
          console.log('❌ User not found or no password');
          return null;
        }

        // Bloquear usuários pendentes ou suspensos
        if (user.status === 'pending') {
          console.log('❌ User pending approval');
          throw new Error('Sua conta está aguardando aprovação do administrador');
        }

        if (user.status === 'suspended') {
          console.log('❌ User suspended');
          throw new Error('Sua conta foi suspensa. Entre em contato com o administrador');
        }

        const passwordMatch = await bcrypt.compare(
          credentials.password,
          user.password
        );

        console.log('🔐 Password match:', passwordMatch);

        if (!passwordMatch) {
          console.log('❌ Password mismatch');
          return null;
        }

        console.log('✅ Authentication successful');
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.imageUrl,
        };
      } catch (error) {
        console.error('❌ [AUTH] Error in credentials provider:', error);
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
          prompt: "consent select_account",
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
  debug: process.env.NODE_ENV === 'development',
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 dias
  },
  // Forçar URL correta para produção
  ...(process.env.NODE_ENV === 'production' && {
    url: 'https://financas-neon.vercel.app'
  }),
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
              role: true 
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
    async jwt({ token, user, account, trigger }) {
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
      // Se a URL contém callbackUrl, usar ela
      if (url.includes('callbackUrl=')) {
        const urlObj = new URL(url);
        const callbackUrl = urlObj.searchParams.get('callbackUrl');
        if (callbackUrl) {
          // Se for URL relativa, adicionar baseUrl
          if (callbackUrl.startsWith('/')) {
            return `${baseUrl}${callbackUrl}`;
          }
          // Se for URL completa do mesmo domínio, permitir
          if (callbackUrl.startsWith(baseUrl)) {
            return callbackUrl;
          }
        }
      }
      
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
      // Garantir que TODOS os usuários tenham família (novos e existentes)
      if (user.id && !isBuildTime()) {
        try {
          // Verificar se usuário já tem família
          const existingFamily = await prisma.familyMember.findFirst({
            where: { userId: user.id },
            select: { familyId: true }
          });

          // Se não tem família, verificar se tem convites pendentes
          if (!existingFamily) {
            const pendingInvites = await prisma.familyInvitation.findMany({
              where: {
                email: user.email || '',
                status: 'pending',
              },
            });

            // Se NÃO tem convites pendentes, criar família padrão
            if (pendingInvites.length === 0) {
              const { createDefaultFamily } = await import('./family-helper');
              await createDefaultFamily(user.id, user.name || undefined);
              console.log(`✅ Família padrão criada para usuário ${user.id} (${isNewUser ? 'novo' : 'existente'})`);
            } else {
              console.log(`ℹ️ Usuário ${user.id} tem convites pendentes, não criando família padrão`);
            }
          } else {
            console.log(`ℹ️ Usuário ${user.id} já possui família: ${existingFamily.familyId}`);
          }
        } catch (error) {
          console.error('❌ Erro ao verificar/criar família:', error);
          // Não bloquear o login se falhar
        }
      }

      // Log apenas em desenvolvimento
      if (process.env.NODE_ENV === 'development') {
        console.log('🔐 Sign in event:', {
          userId: user.id,
          provider: account?.provider,
          isNewUser,
        });
      }
    },
  },
};

export default NextAuth(authOptions);
