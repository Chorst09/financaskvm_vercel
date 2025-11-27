# 🏗️ Guia de Arquitetura: Integração Google Drive OAuth 2.0

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Fluxo OAuth 2.0](#fluxo-oauth-20)
3. [Escopos e Permissões](#escopos-e-permissões)
4. [Implementação do Callback](#implementação-do-callback)
5. [Persistência de Tokens](#persistência-de-tokens)
6. [Fluxo de Primeira Autenticação](#fluxo-de-primeira-autenticação)
7. [Códigos de Exemplo](#códigos-de-exemplo)

---

## 🎯 Visão Geral

A integração com Google Drive permite que usuários façam backup automático de seus dados financeiros na nuvem, com acesso offline através de Refresh Tokens.

### Arquitetura Atual

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│   Cliente   │─────▶│  Next.js API │─────▶│ Google APIs │
│  (Browser)  │◀─────│   (Server)   │◀─────│   (OAuth)   │
└─────────────┘      └──────────────┘      └─────────────┘
       │                     │                      │
       │                     ▼                      │
       │              ┌─────────────┐              │
       └─────────────▶│  PostgreSQL │◀─────────────┘
                      │   (Neon)    │
                      └─────────────┘
```

---

## 🔐 Fluxo OAuth 2.0

### 1. Geração da URL de Autorização

O fluxo OAuth 2.0 usa o **Google Identity Services (GIS)** para autenticação:

```typescript
// src/lib/google-drive-service.ts (já implementado)

const SCOPES = 'https://www.googleapis.com/auth/drive.file ' +
               'https://www.googleapis.com/auth/userinfo.profile ' +
               'https://www.googleapis.com/auth/userinfo.email';

// Inicialização do Token Client
tokenClient = google.accounts.oauth2.initTokenClient({
  client_id: CLIENT_ID,
  scope: SCOPES,
  callback: async (tokenResponse) => {
    // Processar resposta
  },
});

// Solicitar autorização
export function handleAuthClick(options: { prompt?: string } = {}) {
  tokenClient.requestAccessToken(options);
}
```

### 2. Fluxo Completo

```mermaid
sequenceDiagram
    participant U as Usuário
    participant A as App
    participant G as Google
    participant D as Database

    U->>A: Clica "Conectar Google Drive"
    A->>G: Solicita autorização (OAuth 2.0)
    G->>U: Mostra tela de consentimento
    U->>G: Aprova permissões
    G->>A: Retorna Access Token
    A->>G: Solicita Refresh Token
    G->>A: Retorna Refresh Token
    A->>D: Salva Refresh Token
    A->>U: Confirmação de sucesso
```

---

## 🔑 Escopos e Permissões

### Escopos Utilizados

1. **`https://www.googleapis.com/auth/drive.file`** (Recomendado)
   - ✅ Acesso APENAS aos arquivos criados pelo app
   - ✅ Mais seguro e restrito
   - ✅ Usuários se sentem mais confortáveis

2. **`https://www.googleapis.com/auth/drive.appdata`** (Atual)
   - ✅ Pasta especial oculta do usuário
   - ✅ Não aparece no Drive do usuário
   - ⚠️ Menos visível para o usuário

3. **`https://www.googleapis.com/auth/userinfo.profile`**
   - Informações do perfil (nome, foto)

4. **`https://www.googleapis.com/auth/userinfo.email`**
   - Email do usuário

### Migração para Escopo Restrito

```typescript
// Atualizar em src/lib/google-drive-service.ts
const SCOPES = 'https://www.googleapis.com/auth/drive.file ' +
               'https://www.googleapis.com/auth/userinfo.profile ' +
               'https://www.googleapis.com/auth/userinfo.email';

// Atualizar criação de arquivo para usar pasta raiz
async function createFile(content: string): Promise<void> {
  const fileMetadata = {
    name: BACKUP_FILE_NAME,
    // Remover: parents: ['appDataFolder']
    // Usar pasta raiz ou criar pasta específica
  };
  // ...
}
```

---

## 📥 Implementação do Callback

### Estrutura do Callback

```typescript
// Callback já implementado em src/lib/google-drive-service.ts
callback: async (tokenResponse: any) => {
  if (tokenResponse.error) {
    // Tratar erros
    handleAuthError(tokenResponse);
    return;
  }

  // 1. Configurar token no cliente
  gapi.client.setToken({ 
    access_token: tokenResponse.access_token 
  });

  // 2. Obter perfil do usuário
  const profile = await getUserProfile();

  // 3. Carregar dados do Drive
  const data = await loadFromDrive();

  // 4. Notificar aplicação
  onAuthChangeCallback(true, profile, data);
}
```

### Tratamento de Erros

```typescript
function handleAuthError(tokenResponse: any) {
  const errorMap = {
    'redirect_uri_mismatch': 'URL de redirecionamento não autorizada',
    'access_denied': 'Usuário negou acesso',
    'invalid_client': 'Client ID inválido',
    'invalid_request': 'Requisição inválida'
  };

  const message = errorMap[tokenResponse.error] || 
                  tokenResponse.error_description;
  
  onAuthChangeCallback(false, undefined, undefined, message);
}
```

---

## 💾 Persistência de Tokens

### Schema do Banco de Dados

```prisma
// prisma/schema.prisma
model User {
  id                String    @id @default(cuid())
  email             String    @unique
  name              String?
  
  // Google Drive OAuth
  googleAccessToken  String?   // Token de acesso (expira em 1h)
  googleRefreshToken String?   // Token de refresh (permanente)
  googleTokenExpiry  DateTime? // Quando o access token expira
  googleDriveEnabled Boolean   @default(false)
  
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
}
```

### API para Salvar Tokens

```typescript
// src/app/api/google-drive/save-tokens/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const { accessToken, refreshToken, expiresIn } = await request.json();

    const userId = (session.user as any).id;
    const expiryDate = new Date(Date.now() + expiresIn * 1000);

    await prisma.user.update({
      where: { id: userId },
      data: {
        googleAccessToken: accessToken,
        googleRefreshToken: refreshToken,
        googleTokenExpiry: expiryDate,
        googleDriveEnabled: true,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao salvar tokens:', error);
    return NextResponse.json(
      { error: 'Erro ao salvar tokens' },
      { status: 500 }
    );
  }
}
```

### API para Renovar Access Token

```typescript
// src/app/api/google-drive/refresh-token/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const userId = (session.user as any).id;
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { googleRefreshToken: true },
    });

    if (!user?.googleRefreshToken) {
      return NextResponse.json(
        { error: 'Refresh token não encontrado' },
        { status: 404 }
      );
    }

    // Renovar token com Google
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        refresh_token: user.googleRefreshToken,
        grant_type: 'refresh_token',
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error_description || 'Erro ao renovar token');
    }

    // Atualizar no banco
    const expiryDate = new Date(Date.now() + data.expires_in * 1000);
    
    await prisma.user.update({
      where: { id: userId },
      data: {
        googleAccessToken: data.access_token,
        googleTokenExpiry: expiryDate,
      },
    });

    return NextResponse.json({
      accessToken: data.access_token,
      expiresIn: data.expires_in,
    });
  } catch (error) {
    console.error('Erro ao renovar token:', error);
    return NextResponse.json(
      { error: 'Erro ao renovar token' },
      { status: 500 }
    );
  }
}
```

---

## 🎉 Fluxo de Primeira Autenticação

### Modal de Boas-Vindas

Após o primeiro login, mostrar um modal perguntando se o usuário quer conectar o Google Drive.

```typescript
// src/components/auth/welcome-modal.tsx
'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Cloud, Shield, Zap } from 'lucide-react';

interface WelcomeModalProps {
  open: boolean;
  onClose: () => void;
  onConnectDrive: () => void;
}

export function WelcomeModal({ 
  open, 
  onClose, 
  onConnectDrive 
}: WelcomeModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            Bem-vindo ao Finanças Zen! 🎉
          </DialogTitle>
          <DialogDescription>
            Seus dados estão seguros conosco
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-sm text-muted-foreground">
            Gostaria de conectar sua conta Google Drive para fazer backup 
            automático dos seus dados?
          </p>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Cloud className="h-5 w-5 text-blue-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Backup Automático</p>
                <p className="text-xs text-muted-foreground">
                  Seus dados são salvos automaticamente na nuvem
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">100% Seguro</p>
                <p className="text-xs text-muted-foreground">
                  Apenas você tem acesso aos seus arquivos
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Zap className="h-5 w-5 text-yellow-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Acesso Offline</p>
                <p className="text-xs text-muted-foreground">
                  Funciona mesmo sem internet
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Button onClick={onConnectDrive} className="w-full">
            Conectar Google Drive
          </Button>
          <Button 
            onClick={onClose} 
            variant="outline" 
            className="w-full"
          >
            Agora não
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground">
          Você pode conectar o Google Drive depois nas Configurações
        </p>
      </DialogContent>
    </Dialog>
  );
}
```

### Integração no Fluxo de Login

```typescript
// src/app/auth/signin/page.tsx
import { WelcomeModal } from '@/components/auth/welcome-modal';
import { handleAuthClick } from '@/lib/google-drive-service';

export default function SignIn() {
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // ... código de login existente ...

    if (result?.ok) {
      // Verificar se é primeiro login
      const isFirstLogin = await checkIfFirstLogin();
      
      if (isFirstLogin) {
        setShowWelcomeModal(true);
      } else {
        router.push('/home');
      }
    }
  };

  const handleConnectDrive = () => {
    setShowWelcomeModal(false);
    handleAuthClick({ prompt: 'consent' });
    router.push('/home');
  };

  return (
    <>
      {/* ... formulário de login ... */}
      
      <WelcomeModal
        open={showWelcomeModal}
        onClose={() => {
          setShowWelcomeModal(false);
          router.push('/home');
        }}
        onConnectDrive={handleConnectDrive}
      />
    </>
  );
}
```

---

## 📝 Códigos de Exemplo Completos

### 1. Verificar Primeiro Login

```typescript
// src/lib/api-client.ts
export async function checkIfFirstLogin(): Promise<boolean> {
  try {
    const response = await fetch('/api/user/first-login');
    const data = await response.json();
    return data.isFirstLogin;
  } catch (error) {
    return false;
  }
}
```

```typescript
// src/app/api/user/first-login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ isFirstLogin: false });
    }

    const userId = (session.user as any).id;
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { 
        createdAt: true,
        googleDriveEnabled: true,
      },
    });

    if (!user) {
      return NextResponse.json({ isFirstLogin: false });
    }

    // Considera primeiro login se:
    // 1. Conta criada há menos de 5 minutos
    // 2. Google Drive ainda não foi configurado
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const isFirstLogin = user.createdAt > fiveMinutesAgo && 
                         !user.googleDriveEnabled;

    return NextResponse.json({ isFirstLogin });
  } catch (error) {
    return NextResponse.json({ isFirstLogin: false });
  }
}
```

### 2. Hook para Google Drive

```typescript
// src/hooks/useGoogleDrive.ts
import { useState, useEffect, useCallback } from 'react';
import { 
  initClient, 
  handleAuthClick, 
  handleSignoutClick,
  saveToDrive,
  loadFromDrive 
} from '@/lib/google-drive-service';
import type { BackupData, UserProfile } from '@/lib/types';

export function useGoogleDrive() {
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | undefined>();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initClient((isAuthorized, userProfile, data, errorMsg) => {
      setIsConnected(isAuthorized);
      setProfile(userProfile);
      setError(errorMsg || null);
      setIsLoading(false);
    });
  }, []);

  const connect = useCallback(() => {
    handleAuthClick({ prompt: 'consent' });
  }, []);

  const disconnect = useCallback(async () => {
    await handleSignoutClick();
    setIsConnected(false);
    setProfile(undefined);
  }, []);

  const saveData = useCallback(async (data: BackupData) => {
    if (!isConnected) {
      throw new Error('Google Drive não conectado');
    }
    await saveToDrive(data);
  }, [isConnected]);

  const loadData = useCallback(async () => {
    if (!isConnected) {
      throw new Error('Google Drive não conectado');
    }
    return await loadFromDrive();
  }, [isConnected]);

  return {
    isConnected,
    isLoading,
    profile,
    error,
    connect,
    disconnect,
    saveData,
    loadData,
  };
}
```

---

## 🚀 Próximos Passos

1. ✅ Adicionar campos no schema do Prisma
2. ✅ Criar APIs para salvar/renovar tokens
3. ✅ Implementar modal de boas-vindas
4. ✅ Integrar no fluxo de login
5. ⏳ Testar fluxo completo
6. ⏳ Documentar para usuários finais

---

## 📚 Referências

- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [Google Drive API](https://developers.google.com/drive/api/guides/about-sdk)
- [Google Identity Services](https://developers.google.com/identity/gsi/web)
- [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction)

---

**Autor:** Arquiteto de Software Sênior  
**Data:** 27/11/2025  
**Versão:** 1.0
